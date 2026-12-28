# LNPlayer Windows CI Runner image

This image is a reusable, self-contained Windows CI runner environment, not a build wrapper. It includes the LNPlayer Windows toolchain and both runner agents. Select GitHub Actions or GitLab Runner when starting the container with RUNNER_PROVIDER.

## Build requirements

The build machine needs only:

- Windows with Docker Desktop switched to Windows containers (or a compatible Windows Server Docker host).
- Docker configured to build Windows Server 2022 containers with Hyper-V isolation.
- Network access to Microsoft, Qt, GitHub, GitLab, and the dependency download endpoints.
- A Qt account JWT for the official Qt online installer, supplied as the QT_INSTALLER_JWT_TOKEN process environment variable during the build.

The build machine does not need Visual Studio, MSVC, CMake, Ninja, Git, Qt, Python, or an LNPlayer checkout. The build script does not read or copy any host development environment.

Set the Qt installer token in the current PowerShell process without putting it in the command history:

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

The token is passed only to the intermediate Qt installation stage. The final runner image copies the Qt SDK directory, not the Qt account configuration. Docker may retain intermediate build cache metadata; use a short-lived Qt token and remove the build cache after the image is built if the build host is shared.

## Image contents

- Windows Server Core LTSC 2022 with .NET Framework 4.8.1 runtime.
- Visual Studio 2022 Build Tools with MSVC x64, Windows SDK 10.0.26100, CMake, Ninja, Git, curl and NMake.
- Qt 6.12.0 MSVC 2022 x64, including the Qt SVG add-on required by the current CMake project.
- GitHub Actions Runner and GitLab Runner binaries, downloaded during the image build.
- No repository checkout, runner registration token, Qt account file, or project build command is embedded in the final image.

FFmpeg 8.1.2, Asio 1.38.2 and SQLite 3.54.1 are downloaded and prepared by LNPlayer's CMake configuration in the runner workspace. Keep runner workspaces persistent if you want the repository-local dependency cache reused across jobs.

## Build the image

The script uses its own directory as the Docker build context:

~~~powershell
.\docker\windows\build-image.ps1
~~~

The script resolves the latest stable GitHub Actions Runner and GitLab Runner versions, then passes those exact versions into the image build. Pin versions explicitly for repeatable rebuilds:

~~~powershell
.\docker\windows\build-image.ps1 -ImageName "lnplayer-runner:2026.12" -GitHubRunnerVersion "2.x.x" -GitLabRunnerVersion "19.x.x"
~~~

The Dockerfile downloads and installs Visual Studio Build Tools, Qt, and both runner agents inside the image. The resulting image is independent of the build machine's installed software.

## Start as a GitHub Actions runner

Create a repository-level or organization-level self-hosted runner registration token in GitHub. Pass the URL and short-lived token only at container startup; never put them in the Dockerfile or image.

~~~powershell
docker run -d --name lnplayer-github-runner --restart unless-stopped --isolation=hyperv -e RUNNER_PROVIDER=github -e GITHUB_URL="https://github.com/OWNER/REPOSITORY" -e GITHUB_TOKEN="REGISTRATION_TOKEN" -e RUNNER_NAME="lnplayer-windows-01" -e GITHUB_LABELS="self-hosted,Windows,X64,LNPlayer,MSVC2022,Qt6" -v lnplayer-github-state:C:\runner-state lnplayer-runner:2026.12
~~~

The runner runs in the foreground. Its registration data and work directory live in the named volume. To create an ephemeral runner that accepts one job and exits, set GITHUB_EPHEMERAL=true and use --restart no (do not use --restart unless-stopped); the container manager must then create a fresh container with a fresh registration token.

This is a Windows shell runner. GitHub documents that Docker container actions and service containers require a Linux runner; do not route such jobs to this Windows runner.

## Start as a GitLab Runner

Create a GitLab project/group/instance runner and obtain its runner authentication token (usually prefixed glrt-):

~~~powershell
docker run -d --name lnplayer-gitlab-runner --restart unless-stopped --isolation=hyperv -e RUNNER_PROVIDER=gitlab -e GITLAB_URL="https://gitlab.example.com" -e GITLAB_RUNNER_TOKEN="glrt-REPLACE_ME" -v lnplayer-gitlab-state:C:\runner-state lnplayer-runner:2026.12
~~~

Create the runner in GitLab first and set its description and tags in the GitLab UI (for example, windows, lnplayer, msvc2022, qt6). With a runner authentication token, GitLab owns those runner attributes; the entrypoint only registers the token and selects the local shell executor. It then starts GitLab Runner in the foreground. The config and working directory persist in the named volume. Jobs execute inside this container; this image is not a Docker executor manager and does not run nested Docker containers.

## Distribute to other Windows devices

Export/import the image:

~~~powershell
docker save -o LNPlayer-runner-2026.12.tar lnplayer-runner:2026.12
docker load -i LNPlayer-runner-2026.12.tar
~~~

Alternatively, push/pull through a private container registry. Other devices need a compatible Windows Docker host configured for Windows containers and Hyper-V isolation, with Windows Server 2022 container compatibility. The runtime host does not need Visual Studio, Qt, CMake, Ninja, Git, Python, or any other development tool installed.

## Boundaries and security

- The image is for CI compilation and tests. D3D11 hardware acceleration, WASAPI devices, and real playback still require host-side validation.
- Windows containers do not support Docker-in-Docker. Do not configure a nested docker-windows executor inside this container.
- Do not mount the Docker engine named pipe unless a job explicitly needs host Docker control; that grants substantial control over the host.
- Keep runner state volumes private: they contain runner credentials.
- Visual Studio Build Tools, Qt, and FFmpeg have separate licensing obligations. Restrict image distribution to users covered by those terms; do not publish the image publicly.
