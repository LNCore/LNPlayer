add_library(lnplayer_platform STATIC
    audio_output_factory.cpp
    d3d11_video_device.cpp
    wasapi_audio_output.cpp
)
target_include_directories(lnplayer_platform
    PUBLIC
        "${PROJECT_SOURCE_DIR}/platform/interfaces"
        "${CMAKE_CURRENT_SOURCE_DIR}/include"
    PRIVATE
        "${CMAKE_CURRENT_SOURCE_DIR}"
)
target_link_libraries(lnplayer_platform PRIVATE ole32 uuid)
