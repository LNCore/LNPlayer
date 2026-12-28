# LNPlayer Windows CI Runner image

This image is a reusable Windows CI runner environment, not a build wrapper. It contains the LNPlayer toolchain plus both runner agents. Select GitHub Actions or GitLab Runner when starting the container with RUNNER_PROVIDER.

## Image contents

- Windows Server Core LTSC 2022 with .NET Framework 4.8.1 runtime.
- Visual Studio 2022 Build Tools: MSVC x64, CMake integration, Git, Windows 11 SDK 10.0.26100.
- Qt 6.12.0 MSVC 2022 x64.
- GitHub Actions Runner and GitLab Runner binaries. Their exact versions are resolved and printed by the image-build script.
- No repository checkout, registration token, personal credential, or project build command is embedded in the image.

FFmpeg 8.1.2, Asio 1.38.2 and SQLite 3.54.1 are downloaded by LNPlayer's CMake configuration into its repository-local ignored 3rd_cache directory. Keep runner workspaces persistent if you want this dependency cache reused across jobs.

## Build the image once

On a Windows device with Docker Desktop switched to Windows containers, run from the repository root:

~~~powershell
.\docker\windows\build-image.ps1
~~~

The default Qt source is D:\EVR\QT\6.12.0\msvc2022_64. Override it and the image tag if needed:

~~~powershell
.\docker\windows\build-image.ps1 -QtRoot "E:\SDK\Qt\6.12.0\msvc2022_64" -ImageName "lnplayer-runner:2026.12"
~~~

Runner versions can also be pinned explicitly with GitHubRunnerVersion and GitLabRunnerVersion. If omitted, the script resolves the latest stable release at image-build time. The script stages Qt and the runner binaries in a temporary context and removes it after building.

## Start as a GitHub Actions runner

Create a repository-level or organization-level self-hosted runner registration token in GitHub. Pass the URL and short-lived token only at container startup; never put them in the Dockerfile or image.

~~~powershell
docker run -d --name lnplayer-github-runner --restart unless-stopped --isolation=hyperv `
  -e RUNNER_PROVIDER=github `
  -e GITHUB_URL="https://github.com/OWNER/REPOSITORY" `
  -e GITHUB_TOKEN="REGISTRATION_TOKEN" `
  -e RUNNER_NAME="lnplayer-windows-01" `
  -e GITHUB_LABELS="self-hosted,Windows,X64,LNPlayer,MSVC2022,Qt6" `
  -v lnplayer-github-state:C:\runner-state `
  lnplayer-runner:2026.12
~~~

The runner runs in the foreground. Its registration data and work directory live in the named volume. To create an ephemeral runner that accepts one job and exits, set GITHUB_EPHEMERAL=true and use --restart no (do not use --restart unless-stopped); the container manager must then create a fresh container with a fresh registration token.

This is a Windows shell runner. GitHub documents that Docker container actions and service containers require a Linux runner; do not route such jobs to this Windows runner.

## Start as a GitLab Runner

Create a GitLab project/group/instance runner and obtain its runner authentication token (usually prefixed glrt-):

~~~powershell
docker run -d --name lnplayer-gitlab-runner --restart unless-stopped --isolation=hyperv `
  -e RUNNER_PROVIDER=gitlab `
  -e GITLAB_URL="https://gitlab.example.com" `
  -e GITLAB_RUNNER_TOKEN="glrt-REPLACE_ME" `
  -v lnplayer-gitlab-state:C:\runner-state `
  lnplayer-runner:2026.12
~~~

Create the runner in GitLab first and set its description and tags in the GitLab UI (for example, windows, lnplayer, msvc2022, qt6). With a runner authentication token, GitLab owns those runner attributes; the entrypoint only registers the token and selects the local shell executor. It then starts GitLab Runner in the foreground. The config and working directory persist in the named volume. Jobs execute inside this container; this image is not a Docker executor manager and does not run nested Docker containers.

## Distribute to other Windows devices

Export/import the image:

~~~powershell
docker save -o LNPlayer-runner-2026.12.tar lnplayer-runner:2026.12
docker load -i LNPlayer-runner-2026.12.tar
~~~

Alternatively, push/pull through a private container registry. Other devices need Docker Desktop configured for Windows containers and Hyper-V isolation, and must be compatible with Windows Server 2022 containers. Windows 10 is not a target for this image.

## Boundaries and security

- The image is for CI compilation and tests. D3D11 hardware acceleration, WASAPI devices, and real playback still require host-side validation.
- Windows containers do not support Docker-in-Docker. Do not configure a nested docker-windows executor inside this container.
- Do not mount the Docker engine named pipe unless a job explicitly needs host Docker control; that grants substantial control over the host.
- Keep runner state volumes private: they contain runner credentials.
- Visual Studio Build Tools, Qt, and FFmpeg have separate licensing obligations. Restrict image distribution to users covered by those terms; do not publish the image publicly.
