FROM mcr.microsoft.com/dotnet/framework/runtime:4.8.1-windowsservercore-ltsc2022

SHELL ["powershell.exe", "-NoLogo", "-ExecutionPolicy", "Bypass", "-Command", "$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue';"]

# Visual Studio Build Tools 2022: MSVC x64, CMake integration and Windows 11 SDK.
ADD https://aka.ms/vs/17/release/vs_BuildTools.exe C:/TEMP/vs_BuildTools.exe

RUN New-Item -ItemType Directory -Force C:/BuildTools | Out-Null; $installer = Start-Process C:/TEMP/vs_BuildTools.exe -ArgumentList @('--quiet', '--wait', '--norestart', '--nocache', '--installPath', 'C:\BuildTools', '--add', 'Microsoft.VisualStudio.Workload.VCTools', '--add', 'Microsoft.VisualStudio.Component.VC.CMake.Project', '--add', 'Microsoft.VisualStudio.Component.Windows11SDK.26100', '--includeRecommended') -Wait -PassThru; if ($installer.ExitCode -notin @(0, 3010)) { throw "Visual Studio Build Tools installation failed: $($installer.ExitCode)" }; Remove-Item C:/TEMP/vs_BuildTools.exe -Force

COPY Qt/ C:/deps/Qt/6.12.0/msvc2022_64/
ENV QT_ROOT=C:/deps/Qt/6.12.0/msvc2022_64
ENV VSCMD_SKIP_SENDTELEMETRY=1

RUN New-Item -ItemType Directory -Force C:/tools | Out-Null
COPY build-in-container.ps1 C:/tools/build-in-container.ps1
WORKDIR C:/src

ENTRYPOINT ["powershell.exe", "-NoLogo", "-ExecutionPolicy", "Bypass", "-File", "C:\\tools\\build-in-container.ps1"]
