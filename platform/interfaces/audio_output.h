#ifndef LNPLAYER_PLATFORM_AUDIO_OUTPUT_H
#define LNPLAYER_PLATFORM_AUDIO_OUTPUT_H

#include <cstdint>
#include <memory>

namespace lnplayer
{
class AudioOutput
{
public:
    virtual ~AudioOutput() = default;
    virtual bool open() = 0;
    virtual bool write(const float* interleaved_stereo, uint32_t frames) = 0;
    virtual bool flush() = 0;
    virtual bool current_padding(uint32_t& frames) const = 0;
    virtual bool clock_position(uint64_t& frames) const = 0;
    virtual bool drain() = 0;
    virtual void close() = 0;
    virtual int sample_rate() const = 0;
    virtual int channels() const = 0;
};

// A null result means the selected platform has no audio output implementation.
std::unique_ptr<AudioOutput> create_platform_audio_output();
}
#endif
