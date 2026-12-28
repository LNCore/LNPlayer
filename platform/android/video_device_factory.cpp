#include "video_device.h"

namespace lnplayer
{
std::shared_ptr<VideoDevice> create_platform_video_device(void*)
{
    return {};
}
}
