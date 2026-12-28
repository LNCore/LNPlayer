FROM mcr.microsoft.com/dotnet/framework/runtime:4.8.1-windowsservercore-ltsc2022 AS qt-sdk

ARG QT_INSTALLER_JWT_TOKEN

SHELL ["powershell.exe", "-NoLogo", "-ExecutionPolicy", "Bypass", "-Command", "$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue';"]

RUN if ([string]::IsNullOrWhiteSpace($env:QT_INSTALLER_JWT_TOKEN)) { throw 'QT_INSTALLER_JWT_TOKEN build argument is required. Obtain it from the Qt account installer configuration.' }; $index = Invoke-WebRequest -Uri 'https://download.qt.io/official_releases/online_installers/' -UseBasicParsing; $installerMatches = [regex]::Matches($index.Content, 'qt-unified-windows-x64-([0-9.]+)-online\.exe'); if ($installerMatches.Count -eq 0) { throw 'Could not resolve the official Qt Windows online installer download.' }; $versions = @($installerMatches | ForEach-Object { [version]$_.Groups[1].Value } | Sort-Object -Descending); $installerVersion = $versions[0].ToString(); $installerName = "qt-unified-windows-x64-$installerVersion-online.exe"; Invoke-WebRequest -Uri "https://download.qt.io/official_releases/online_installers/$installerName" -OutFile C:/qt-online-installer.exe; $searchOutput = & C:/qt-online-installer.exe search '.*6120.*qtsvg.*'; if ($LASTEXITCODE -ne 0) { throw 'Qt installer could not query the Qt 6.12.0 SVG package.' }; $packageMatch = [regex]::Match(($searchOutput -join [Environment]::NewLine), '(?s)<availablepackages>.*?</availablepackages>'); if (-not $packageMatch.Success) { throw 'Qt installer returned no parseable package list for Qt SVG.' }; $packageXml = [xml]$packageMatch.Value; $svgPackage = @($packageXml.availablepackages.package | Where-Object { $_.name -match 'qtsvg' } | Select-Object -First 1); if ($svgPackage.Count -eq 0) { throw 'Qt 6.12.0 Qt SVG add-on package was not found.' }; $qtPackages = @('qt.qt6.6120.win64_msvc2022_64', $svgPackage[0].name); $qtArguments = @('--root', 'C:\Qt', '--accept-licenses', '--accept-obligations', '--default-answer', '--confirm-command', 'install') + $qtPackages; $qtInstaller = Start-Process C:/qt-online-installer.exe -ArgumentList $qtArguments -Wait -PassThru; if ($qtInstaller.ExitCode -ne 0) { throw "Qt installation failed: $($qtInstaller.ExitCode)." }; if (-not (Test-Path 'C:\Qt\6.12.0\msvc2022_64\lib\cmake\Qt6\Qt6Config.cmake')) { throw 'Qt 6.12.0 MSVC 2022 installation is incomplete.' }; if (-not (Test-Path 'C:\Qt\6.12.0\msvc2022_64\lib\cmake\Qt6Svg\Qt6SvgConfig.cmake')) { throw 'Qt 6.12.0 Qt SVG module is missing.' }; Remove-Item C:/qt-online-installer.exe -Force; Remove-Item 'C:\Users\ContainerAdministrator\AppData\Roaming\Qt\qtaccount.ini' -Force -ErrorAction SilentlyContinue

FROM mcr.microsoft.com/dotnet/framework/runtime:4.8.1-windowsservercore-ltsc2022 AS runner-image

SHELL ["powershell.exe", "-NoLogo", "-ExecutionPolicy", "Bypass", "-Command", "$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue';"]

ARG GITHUB_RUNNER_VERSION
ARG GITLAB_RUNNER_VERSION

ENV QT_ROOT=C:/Qt/6.12.0/msvc2022_64
ENV VSCMD_SKIP_SENDTELEMETRY=1
ENV RUNNER_PROVIDER=github

RUN New-Item -ItemType Directory -Force C:/BuildTools, C:/TEMP, C:/runner | Out-Null; Invoke-WebRequest -Uri https://aka.ms/vs/17/release/vs_BuildTools.exe -OutFile C:/TEMP/vs_BuildTools.exe; $installer = Start-Process C:/TEMP/vs_BuildTools.exe -ArgumentList @('--quiet', '--wait', '--norestart', '--nocache', '--installPath', 'C:\BuildTools', '--add', 'Microsoft.VisualStudio.Workload.VCTools', '--add', 'Microsoft.VisualStudio.Component.VC.Tools.x86.x64', '--add', 'Microsoft.VisualStudio.Component.VC.CMake.Project', '--add', 'Microsoft.VisualStudio.Component.Git', '--add', 'Microsoft.VisualStudio.Component.Windows11SDK.26100') -Wait -PassThru; if ($installer.ExitCode -notin @(0, 3010)) { throw "Visual Studio Build Tools installation failed: $($installer.ExitCode)" }; Remove-Item C:/TEMP/vs_BuildTools.exe -Force

COPY --from=qt-sdk C:/Qt C:/Qt

RUN if ([string]::IsNullOrWhiteSpace($env:GITHUB_RUNNER_VERSION)) { throw 'GITHUB_RUNNER_VERSION build argument is required.' }; if ([string]::IsNullOrWhiteSpace($env:GITLAB_RUNNER_VERSION)) { throw 'GITLAB_RUNNER_VERSION build argument is required.' }; New-Item -ItemType Directory -Force C:/runner/github | Out-Null; $githubZip = 'C:/TEMP/github-runner.zip'; $githubUrl = "https://github.com/actions/runner/releases/download/v$env:GITHUB_RUNNER_VERSION/actions-runner-win-x64-$env:GITHUB_RUNNER_VERSION.zip"; Invoke-WebRequest -Uri $githubUrl -OutFile $githubZip; Expand-Archive -Path $githubZip -DestinationPath C:/runner/github -Force; $gitlabUrl = "https://gitlab-runner-downloads.s3.amazonaws.com/v$env:GITLAB_RUNNER_VERSION/binaries/gitlab-runner-windows-amd64.exe"; Invoke-WebRequest -Uri $gitlabUrl -OutFile C:/runner/gitlab-runner.exe; Remove-Item C:/TEMP/github-runner.zip -Force

COPY entrypoint.ps1 C:/runner/entrypoint.ps1

WORKDIR C:/runner
ENTRYPOINT ["powershell.exe", "-NoLogo", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", "C:\\runner\\entrypoint.ps1"]
