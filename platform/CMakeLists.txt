if(WIN32)
    add_subdirectory(windows)
elseif(ANDROID)
    # Android audio output is not implemented; do not imply playback support.
    add_library(lnplayer_platform INTERFACE)
else()
    message(FATAL_ERROR "No LNPlayer platform implementation for this target.")
endif()
