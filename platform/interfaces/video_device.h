#ifndef LNPLAYER_PLATFORM_VIDEO_DEVICE_H
#define LNPLAYER_PLATFORM_VIDEO_DEVICE_H

#include <cstdint>
#include <memory>
#include <string>
#include <vector>

struct AVFrame;
struct AVBufferRef;

namespace lnplayer
{
class VideoDevice;

struct PlatformVideoFrame
{
    void* native_handle = nullptr;
    uint32_t array_slice = 0;
    uint32_t format = 0;
    std::shared_ptr<void> owner;
};

struct RetainedVideoFrame
{
    std::shared_ptr<VideoDevice> device;
    std::shared_ptr<void> frame;
};

class VideoDevice
{
public:
    virtual ~VideoDevice() = default;
    // Stable identity for detecting replacement of the same native device.
    virtual void* native_identity() const noexcept = 0;
    // Returns a newly owned FFmpeg device-context reference, or null on failure.
    virtual AVBufferRef* create_device_context() = 0;
    virtual int hardware_pixel_format() const noexcept = 0;
    virtual bool is_hardware_frame(const AVFrame* frame) const = 0;
    // On success, takes ownership of frame through output.owner. On failure,
    // ownership remains with the caller.
    virtual bool retain_frame(AVFrame* frame, PlatformVideoFrame& output,
        std::string& error) = 0;
    virtual bool transfer_frame(const AVFrame* source, AVFrame* destination,
        std::string& error) = 0;
    virtual bool convert_frame(const std::shared_ptr<void>& frame_owner,
        std::vector<uint8_t>& pixels, int& width, int& height, int& stride,
        float& display_aspect_ratio, int ycbcr_matrix, int ycbcr_full_range,
        std::string& error) = 0;
};

// Consumes one caller-owned native-device reference when native_device is non-null.
std::shared_ptr<VideoDevice> create_platform_video_device(void* native_device);
}

#endif
