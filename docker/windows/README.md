# LNPlayer Windows build image

This image packages the Windows build toolchain so additional Windows 11 machines do not need to install Visual Studio Build Tools, Qt, CMake or Ninja individually.

## Image contents

- Windows Server Core LTSC 2022 base image with the .NET Framework 4.8.1 runtime.
- Visual Studio 2022 Build Tools, MSVC x64 toolchain and Windows 11 SDK 10.0.26100.
- Visual Studio CMake integration (CMake and Ninja).
- Qt 6.12.0 MSVC 2022 x64, copied from the existing developer installation.
- A build entrypoint that configures, compiles and optionally runs CTest.

FFmpeg 8.1.2 LGPL, standalone Asio 1.38.2 and SQLite 3.54.1 are currently provisioned by the repository CMake configuration into the mounted source tree's ignored 3rd_cache directory. They are not downloaded again on subsequent builds on the same checkout. A fresh checkout on another machine downloads these pinned dependencies on its first configure.

## Build the image once

Run from the repository root in PowerShell, with Docker Desktop switched to **Windows containers**:

~~~powershell
.\docker\windows\build-image.ps1
~~~

The script stages the existing Qt installation into a temporary build context, builds the image, then removes the temporary context. Qt binaries are not committed to Git.

To use a different Qt installation or image tag:

~~~powershell
.\docker\windows\build-image.ps1 -QtRoot "E:\SDK\Qt\6.12.0\msvc2022_64" -ImageName "lnplayer-build:2026.12"
~~~

The first image build downloads and installs Visual Studio Build Tools and can take a long time. Allocate at least 4 GB to the Docker build and ensure the Docker virtual disk has ample free space (Microsoft notes that some Build Tools workloads can require over 90 GB during installation). Subsequent image builds should only be needed when the toolchain or Qt version changes.

## Compile the project

From the repository root:

~~~powershell
.\docker\windows\compile.ps1
~~~

Enable native tests:

~~~powershell
.\docker\windows\compile.ps1 -EnableTests
~~~

Choose Debug:

~~~powershell
.\docker\windows\compile.ps1 -Configuration Debug
~~~

The source is mounted at C:\src; build output is written to .docker-build\build on the host. The container is removed after each build. The image remains installed locally.

## Move the image to another Windows device

### Option A: private container registry

Tag and push the image to a private registry accessible to the intended users:

~~~powershell
docker tag lnplayer-build:2026.12 ghcr.io/OWNER/lnplayer-build:2026.12
docker push ghcr.io/OWNER/lnplayer-build:2026.12
~~~

On the other Windows device:

~~~powershell
docker pull ghcr.io/OWNER/lnplayer-build:2026.12
~~~

Use a private registry. Do not publish an image containing Visual Studio Build Tools to a public registry. Each person using the tools must be covered by the applicable Visual Studio licensing terms.

### Option B: export/import an image archive

On the machine that built the image:

~~~powershell
docker save --output LNPlayer-build-2026.12.tar lnplayer-build:2026.12
~~~

Transfer the archive securely. On the other machine:

~~~powershell
docker load --input LNPlayer-build-2026.12.tar
~~~

The imported image keeps the same tag.

## Requirements and compatibility

- Windows 11 Pro or Enterprise, with Hyper-V available and Docker Desktop configured for Windows containers.
- The image uses the Windows Server 2022 base image with Hyper-V isolation. Microsoft's compatibility matrix lists Windows Server 2022 container images as supported on Windows 11. Windows 10 hosts are not supported by this image.
- The image is for compiling and testing. D3D11 hardware acceleration, WASAPI devices and actual playback must still be validated on the host; the container does not provide a portable GPU/audio device environment.
- The image does not contain the LNPlayer source code. Each device checks out the repository and mounts its own working tree.

## Licensing and security

Visual Studio Build Tools is subject to Microsoft's Visual Studio licensing terms. Keep this image private and limit access to appropriately licensed users. Qt and FFmpeg have their own licensing terms; retain their notices and comply with the selected Qt distribution and FFmpeg LGPL build obligations. Do not place credentials or personal proxy configuration in the image.
