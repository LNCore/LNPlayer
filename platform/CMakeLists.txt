if(WIN32)
    add_subdirectory(windows)
elseif(ANDROID)
    # Android audio output and hardware video-device adapters are not implemented.
    add_library(lnplayer_platform STATIC
        android/audio_output_factory.cpp
        android/video_device_factory.cpp
    )
    target_include_directories(lnplayer_platform PUBLIC
        "${PROJECT_SOURCE_DIR}/platform/interfaces"
    )
else()
    message(FATAL_ERROR "No LNPlayer platform implementation for this target.")
endif()
