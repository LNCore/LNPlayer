# LNPlayer Windows build environment

This image contains only the Windows C++/Qt build toolchain. It does not install, configure, or start GitHub Actions Runner or GitLab Runner. The CI runner is managed separately and may use this image according to its supported executor model.

## Centralized versions and components

All image configuration is in [versions.psd1](versions.psd1). Change that file to update:
- Windows base image.
- Qt SDK version and MSVC package.
- Visual Studio Build Tools installer URL and component/workload IDs, including the Windows SDK component.
- Default image tag.

The Dockerfile and build script consume this configuration. Avoid maintaining version numbers or component selections in multiple places.

The Visual Studio Build Tools bootstrap URL currently selects Microsoft's latest VS 2022 release; the component IDs, including Windows SDK 26100, are listed in the configuration. The Qt online installer bootstrap is resolved from Qt's official installer index; the requested Qt SDK version and package are configured centrally.

## Build requirements

The build host needs:
- Windows Docker host with Windows containers enabled.
- Windows Server 2022 container compatibility and Hyper-V isolation.
- Network access to Microsoft, Qt, and project dependency endpoints.
- A Qt account installer JWT in the current PowerShell process as `QT_INSTALLER_JWT_TOKEN`.

The build host does not need Visual Studio, MSVC, CMake, Ninja, Git, Qt, or an LNPlayer checkout. All development tools are installed inside the image.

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

The current Docker build passes the token as a build argument. This is not a secret-safe transport. Use a short-lived token and a trusted, non-shared build host; do not publish build logs or intermediate cache metadata containing credentials.

## Build

~~~powershell
.\docker\windows\build-image.ps1
~~~

Override only the image tag when needed:

~~~powershell
.\docker\windows\build-image.ps1 -ImageName "lnplayer-build-env:custom"
~~~

## Image contents

- Windows Server Core LTSC 2022 with .NET Framework 4.8.1 runtime.
- Visual Studio 2022 Build Tools with MSVC x64, Windows SDK, CMake, Ninja, Git, curl and NMake.
- Qt SDK for MSVC 2022 x64, including Qt SVG.
- No CI runner binaries, runner registration, repository checkout, project-specific build wrapper, or embedded credentials.

LNPlayer's CMake configuration downloads FFmpeg, Asio and SQLite dependencies in the checked-out workspace. Keep the workspace/dependency cache persistent if you want reuse between builds.

## Run interactively

~~~powershell
docker run --rm -it --isolation=hyperv -v "${PWD}:C:\workspace" lnplayer-build-env:2026.12
~~~

The container starts PowerShell in `C:\workspace`. Initialize the Visual Studio x64 developer environment before invoking CMake:

~~~powershell
$config = Import-PowerShellDataFile ".\\docker\\windows\\versions.psd1"
$vsDevCmd = Join-Path $config.VisualStudioInstallPath "Common7\\Tools\\VsDevCmd.bat"
cmd /c "`"$vsDevCmd`" -arch=x64 -host_arch=x64 && set" | ForEach-Object {
    if ($_ -match '^([^=]+)=(.*)$') { Set-Item "Env:$($matches[1])" $matches[2] }
}
$env:QT_ROOT = "C:\\Qt\\$($config.QtVersion)\\msvc2022_64"
$env:CMAKE_PREFIX_PATH = $env:QT_ROOT
~~~

## Boundaries

- This is a build environment image, not a CI runner manager. Install and run the selected CI runner separately.
- D3D11 hardware acceleration, WASAPI devices and real playback still require host-side validation.
- Visual Studio Build Tools and Qt have separate licensing obligations. Restrict image distribution to users covered by those terms.
