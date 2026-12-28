#ifndef LNPLAYER_WASAPI_AUDIO_OUTPUT_H
#define LNPLAYER_WASAPI_AUDIO_OUTPUT_H

#ifdef _WIN32

#ifndef NOMINMAX
#define NOMINMAX
#endif

#include <windows.h>
#include <audioclient.h>
#include <mmdeviceapi.h>

#include "audio_output.h"

#include <cstdint>

namespace lnplayer
{

class WasapiAudioOutput final : public AudioOutput
{
public:
    WasapiAudioOutput() = default;
    ~WasapiAudioOutput();

    WasapiAudioOutput(const WasapiAudioOutput&) = delete;
    WasapiAudioOutput& operator=(const WasapiAudioOutput&) = delete;

    bool open() override;
    bool write(const float* interleaved_stereo, uint32_t frames) override;
    bool flush() override;
    bool current_padding(uint32_t& frames) const override;
    bool clock_position(uint64_t& frames) const override;
    bool drain() override;
    void close() override;

    int sample_rate() const override;
    int channels() const override;

private:
    bool initialize_com();

    IMMDeviceEnumerator* enumerator_ = nullptr;
    IMMDevice* device_ = nullptr;
    IAudioClient* audio_client_ = nullptr;
    IAudioRenderClient* render_client_ = nullptr;
    IAudioClock* audio_clock_ = nullptr;
    UINT64 audio_clock_frequency_ = 0;
    WAVEFORMATEX* mix_format_ = nullptr;
    HANDLE audio_event_ = nullptr;
    UINT32 buffer_frames_ = 0;
    bool com_initialized_ = false;
    bool started_ = false;
};

}

#endif

#endif
