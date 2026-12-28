#include "audio_output.h"

namespace lnplayer
{
std::unique_ptr<AudioOutput> create_platform_audio_output()
{
    return {};
}
}
