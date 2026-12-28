# LNPlayer Windows build environment

Reusable Windows x64 C++/Qt toolchain image. It contains no GitHub Actions Runner, GitLab Runner, runner registration, repository checkout, or project-specific build wrapper. Install and manage the CI runner separately.

## Centralized configuration

All versions, download URLs, hashes, Visual Studio components, and install paths are in [versions.psd1](versions.psd1). Change that file when updating the environment; the Dockerfile and build script consume its values.

| Component | Version / selection |
|---|---|
| Windows base | Server Core LTSC 2022 + .NET Framework 4.8.1 |
| Visual Studio | VS 2022 Build Tools, MSVC x64, Windows SDK 26100 |
| Qt | 6.12.0 MSVC 2022 x64 + SVG |
| CMake | 4.3.5 |
| Ninja | 1.13.2 |
| NSIS | 3.13 |
| FFmpeg | 8.1.2 x64 shared LGPL |

Visual Studio Build Tools uses Microsoft's VS 2022 release bootstrap URL, so its servicing build follows Microsoft's current VS 2022 release channel. The selected components remain centralized in the configuration.

## Build requirements

The build host needs:
- Windows Docker host with Windows containers enabled.
- Windows Server 2022 container compatibility and Hyper-V isolation.
- Network access to Microsoft, Qt, GitHub Releases, and SourceForge.
- A Qt account installer JWT in the current PowerShell process as `QT_INSTALLER_JWT_TOKEN`.

The build host does not need Visual Studio, MSVC, CMake, Ninja, Git, Qt, FFmpeg, NSIS, or an LNPlayer checkout. All tools and the FFmpeg SDK are installed inside the image.

Set the Qt token without placing it in command history:

~~~powershell
$secureToken = Read-Host "Qt installer JWT" -AsSecureString
$tokenPtr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureToken)
try {
    $env:QT_INSTALLER_JWT_TOKEN = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($tokenPtr)
    .\docker\windows\build-image.ps1
}
finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($tokenPtr)
    Remove-Item Env:QT_INSTALLER_JWT_TOKEN -ErrorAction SilentlyContinue
}
~~~

The current Docker build passes the token as a build argument. This is not a secret-safe transport. Use a short-lived token on a trusted build host and do not publish build logs or intermediate cache metadata containing credentials.

## Build the image

~~~powershell
.\docker\windows\build-image.ps1
~~~

Override only the image tag when needed:

~~~powershell
.\docker\windows\build-image.ps1 -ImageName "lnplayer-build-env:custom"
~~~

CMake, Ninja, and FFmpeg archives are hash-verified. NSIS is version-checked after installation.

## Image contents

- MSVC x64 compiler/linker, Windows SDK, NMake, Git and Visual Studio developer tools.
- Qt 6.12.0 MSVC 2022 x64, Qt Widgets and Qt SVG.
- CMake 4.3.5 and Ninja 1.13.2.
- FFmpeg 8.1.2 x64 shared LGPL SDK and runtime DLLs.
- NSIS 3.13 for CPack installer generation.
- curl and PowerShell.
- No CI runner software or registration state.

Asio 1.38.2 and SQLite 3.54.1 source are fetched by the project's CMake configuration into the mounted workspace cache. They are project dependencies, not compiler/toolchain executables.

## Run the build environment

From the LNPlayer checkout on the Windows Docker host:

~~~powershell
$config = Import-PowerShellDataFile ".\docker\windows\versions.psd1"
docker run --rm -it --isolation=hyperv -v "${PWD}:C:\workspace" $config.ImageName
~~~

Initialize the MSVC x64 environment inside the container:

~~~powershell
$config = Import-PowerShellDataFile ".\docker\windows\versions.psd1"
$vsDevCmd = Join-Path $config.VisualStudioInstallPath "Common7\Tools\VsDevCmd.bat"
cmd /c "`"$vsDevCmd`" -arch=x64 -host_arch=x64 && set" | ForEach-Object {
    if ($_ -match '^([^=]+)=(.*)$') { Set-Item "Env:$($matches[1])" $matches[2] }
}
~~~

The image provides Qt through `CMAKE_PREFIX_PATH` and FFmpeg through `LNPLAYER_FFMPEG_ROOT`, `LNPLAYER_FFMPEG_VERSION`, `LNPLAYER_FFMPEG_LICENSE`, and `LNPLAYER_FFMPEG_SHA256`. These values come from `versions.psd1` and are consumed by the project CMake configuration.

## Configure, build, test, and package

Visual Studio generator:

~~~powershell
cmake -S . -B build -G "Visual Studio 17 2022" -A x64 -DCMAKE_CONFIGURATION_TYPES=RelWithDebInfo -DLNPLAYER_BUILD_TESTS=ON
cmake --build build --config RelWithDebInfo --parallel
ctest --test-dir build -C RelWithDebInfo --output-on-failure
cpack --config build/CPackConfig.cmake -C RelWithDebInfo -G NSIS
~~~

Ninja generator (after initializing MSVC as above):

~~~powershell
cmake -S . -B build-ninja -G Ninja -DCMAKE_BUILD_TYPE=RelWithDebInfo -DLNPLAYER_BUILD_TESTS=ON
cmake --build build-ninja --parallel
ctest --test-dir build-ninja --output-on-failure
cpack --config build-ninja/CPackConfig.cmake -C RelWithDebInfo -G NSIS
~~~

The current native tests are command-line/QtCore tests and do not require a desktop session. Server Core does not provide an interactive desktop. Real window rendering, D3D11 hardware acceleration, WASAPI devices, screenshots, and user-input tests still require an interactive Windows desktop session.

## Boundaries

- This image is a toolchain, not a CI runner or build orchestration system.
- Mount the checkout as the workspace so FetchContent, SQLite, and Asio caches persist under `3rd_cache`.
- Visual Studio Build Tools, Qt, FFmpeg, and NSIS have separate licensing and redistribution terms. Review the applicable notices before distributing the image.
