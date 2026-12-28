#include "video_device.h"

#include <d3d11.h>

extern "C"
{
#include <libavutil/error.h>
#include <libavutil/frame.h>
#include <libavutil/hwcontext.h>
#include <libavutil/hwcontext_d3d11va.h>
#include <libavutil/pixfmt.h>
#include <libswscale/swscale.h>
}

#include <cstddef>
#include <cstdint>

#include <memory>
#include <string>
#include <utility>

namespace lnplayer
{
namespace
{
std::string ffmpeg_error(int error)
{
    char buffer[AV_ERROR_MAX_STRING_SIZE]{};
    av_strerror(error, buffer, sizeof(buffer));
    return buffer;
}

class D3D11VideoDevice final : public VideoDevice
{
public:
    explicit D3D11VideoDevice(ID3D11Device* device) : device_(device) {}
    ~D3D11VideoDevice() override
    {
        if (device_)
            device_->Release();
    }

    void* native_identity() const noexcept override { return device_; }

    AVBufferRef* create_device_context() override
    {
        AVBufferRef* reference = av_hwdevice_ctx_alloc(AV_HWDEVICE_TYPE_D3D11VA);
        if (!reference)
            return nullptr;

        auto* context = reinterpret_cast<AVHWDeviceContext*>(reference->data);
        auto* d3d_context = static_cast<AVD3D11VADeviceContext*>(context->hwctx);
        d3d_context->device = device_;
        d3d_context->device->AddRef();
        d3d_context->device->GetImmediateContext(&d3d_context->device_context);
        if (!d3d_context->device_context)
        {
            av_buffer_unref(&reference);
            return nullptr;
        }

        if (av_hwdevice_ctx_init(reference) < 0)
        {
            av_buffer_unref(&reference);
            return nullptr;
        }
        return reference;
    }

    int hardware_pixel_format() const noexcept override
    {
        return AV_PIX_FMT_D3D11;
    }

    bool is_hardware_frame(const AVFrame* frame) const override
    {
        return frame && frame->format == AV_PIX_FMT_D3D11;
    }

    bool retain_frame(AVFrame* frame, PlatformVideoFrame& output,
        std::string& error) override
    {
        auto* texture = frame
            ? reinterpret_cast<ID3D11Texture2D*>(frame->data[0])
            : nullptr;
        if (!texture)
        {
            error = "The D3D11 video frame has no texture.";
            return false;
        }

        D3D11_TEXTURE2D_DESC description{};
        texture->GetDesc(&description);
        output.native_handle = texture;
        output.array_slice = static_cast<uint32_t>(
            reinterpret_cast<uintptr_t>(frame->data[1]));
        output.format = static_cast<uint32_t>(description.Format);
        output.owner = std::shared_ptr<void>(frame, [](void* value)
        {
            AVFrame* frame_owner = static_cast<AVFrame*>(value);
            av_frame_free(&frame_owner);
        });
        return true;
    }

    bool transfer_frame(const AVFrame* source, AVFrame* destination,
        std::string& error) override
    {
        const int result = av_hwframe_transfer_data(destination, source, 0);
        if (result < 0)
        {
            error = "Unable to transfer the D3D11 video frame: " + ffmpeg_error(result);
            return false;
        }
        return true;
    }

    bool convert_frame(const std::shared_ptr<void>& frame_owner,
        std::vector<uint8_t>& pixels, int& width, int& height, int& stride,
        float& display_aspect_ratio, int ycbcr_matrix, int ycbcr_full_range,
        std::string& error) override
    {
        auto* hardware_frame = static_cast<AVFrame*>(frame_owner.get());
        if (!is_hardware_frame(hardware_frame))
        {
            error = "The retained frame is not a D3D11 hardware frame.";
            return false;
        }

        AVFrame* software_frame = av_frame_alloc();
        if (!software_frame)
        {
            error = "Unable to allocate a software video frame.";
            return false;
        }

        const int transfer_result = av_hwframe_transfer_data(
            software_frame, hardware_frame, 0);
        if (transfer_result < 0)
        {
            error = "Unable to download the D3D11 video frame: " +
                ffmpeg_error(transfer_result);
            av_frame_free(&software_frame);
            return false;
        }

        SwsContext* scaler = sws_getContext(
            software_frame->width, software_frame->height,
            static_cast<AVPixelFormat>(software_frame->format),
            software_frame->width, software_frame->height, AV_PIX_FMT_BGRA,
            SWS_BILINEAR, nullptr, nullptr, nullptr);
        if (!scaler)
        {
            error = "Unable to initialize hardware-frame BGRA conversion.";
            av_frame_free(&software_frame);
            return false;
        }

        int color_space = ycbcr_matrix == 1 ? SWS_CS_ITU709 : SWS_CS_ITU601;
        if (ycbcr_matrix > 1)
        {
            if (hardware_frame->colorspace == AVCOL_SPC_BT2020_NCL ||
                hardware_frame->colorspace == AVCOL_SPC_BT2020_CL)
                color_space = SWS_CS_BT2020;
            else if (hardware_frame->colorspace == AVCOL_SPC_SMPTE240M)
                color_space = SWS_CS_SMPTE240M;
            else if (hardware_frame->colorspace == AVCOL_SPC_FCC)
                color_space = SWS_CS_FCC;
        }
        sws_setColorspaceDetails(
            scaler, sws_getCoefficients(color_space), ycbcr_full_range,
            sws_getCoefficients(SWS_CS_DEFAULT), 1, 0, 1 << 16, 1 << 16);

        width = software_frame->width;
        height = software_frame->height;
        stride = width * 4;
        pixels.resize(static_cast<size_t>(stride) * height);
        uint8_t* destination[] = {pixels.data()};
        int destination_stride[] = {stride};
        const int rows = sws_scale(
            scaler, software_frame->data, software_frame->linesize,
            0, height, destination, destination_stride);
        sws_freeContext(scaler);
        av_frame_free(&software_frame);
        if (rows != height)
        {
            pixels.clear();
            error = "Unable to convert the downloaded video frame.";
            return false;
        }

        const AVRational sample_aspect_ratio = hardware_frame->sample_aspect_ratio;
        display_aspect_ratio =
            sample_aspect_ratio.num > 0 && sample_aspect_ratio.den > 0
                ? static_cast<float>(width) * sample_aspect_ratio.num /
                    (static_cast<float>(height) * sample_aspect_ratio.den)
                : static_cast<float>(width) / static_cast<float>(height);
        return true;
    }

private:
    ID3D11Device* device_ = nullptr;
};
}

std::shared_ptr<VideoDevice> create_platform_video_device(void* native_device)
{
    if (!native_device)
        return {};
    try
    {
        return std::make_shared<D3D11VideoDevice>(
            static_cast<ID3D11Device*>(native_device));
    }
    catch (...)
    {
        static_cast<ID3D11Device*>(native_device)->Release();
        throw;
    }
}
}
