ARG WINDOWS_BASE_IMAGE
FROM ${WINDOWS_BASE_IMAGE} AS qt-sdk

ARG QT_INSTALLER_JWT_TOKEN
ARG QT_VERSION
ARG QT_MSVC_PACKAGE
ARG QT_SVG_PACKAGE_PATTERN

SHELL ["powershell.exe", "-NoLogo", "-ExecutionPolicy", "Bypass", "-Command", "$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue';"]

RUN if ([string]::IsNullOrWhiteSpace($env:QT_INSTALLER_JWT_TOKEN)) { throw 'QT_INSTALLER_JWT_TOKEN build argument is required.' }; $index = Invoke-WebRequest -Uri 'https://download.qt.io/official_releases/online_installers/' -UseBasicParsing; $installerMatches = [regex]::Matches($index.Content, 'qt-unified-windows-x64-([0-9.]+)-online\.exe'); if ($installerMatches.Count -eq 0) { throw 'Could not resolve the official Qt Windows online installer.' }; $installerVersion = (@($installerMatches | ForEach-Object { [version]$_.Groups[1].Value } | Sort-Object -Descending)[0]).ToString(); $installerName = "qt-unified-windows-x64-$installerVersion-online.exe"; Invoke-WebRequest -Uri "https://download.qt.io/official_releases/online_installers/$installerName" -OutFile C:/qt-online-installer.exe; $qtPackageVersion = $env:QT_VERSION.Replace(".", ""); $searchOutput = & C:/qt-online-installer.exe search ".*$qtPackageVersion.*$env:QT_SVG_PACKAGE_PATTERN.*"; if ($LASTEXITCODE -ne 0) { throw 'Qt installer package query failed.' }; $packageMatch = [regex]::Match(($searchOutput -join [Environment]::NewLine), '(?s)<availablepackages>.*?</availablepackages>'); if (-not $packageMatch.Success) { throw 'Qt installer returned no parseable package list.' }; $packageXml = [xml]$packageMatch.Value; $svgPackage = @($packageXml.availablepackages.package | Where-Object { $_.name -match $env:QT_SVG_PACKAGE_PATTERN } | Select-Object -First 1); if ($svgPackage.Count -eq 0) { throw 'Qt SVG package was not found.' }; $qtPackages = @($env:QT_MSVC_PACKAGE, $svgPackage[0].name); $qtArguments = @('--root', 'C:\Qt', '--accept-licenses', '--accept-obligations', '--default-answer', '--confirm-command', 'install') + $qtPackages; $qtInstaller = Start-Process C:/qt-online-installer.exe -ArgumentList $qtArguments -Wait -PassThru; if ($qtInstaller.ExitCode -ne 0) { throw "Qt installation failed: $($qtInstaller.ExitCode)." }; if (-not (Test-Path "C:\Qt\$env:QT_VERSION\msvc2022_64\lib\cmake\Qt6\Qt6Config.cmake")) { throw 'Qt MSVC package installation is incomplete.' }; Remove-Item C:/qt-online-installer.exe -Force; Remove-Item 'C:\Users\ContainerAdministrator\AppData\Roaming\Qt\qtaccount.ini' -Force -ErrorAction SilentlyContinue

ARG WINDOWS_BASE_IMAGE
FROM ${WINDOWS_BASE_IMAGE} AS build-environment

ARG QT_VERSION
ARG VS_INSTALLER_URL
ARG VS_INSTALL_PATH
ARG VS_COMPONENTS

ENV QT_ROOT=C:/Qt/${QT_VERSION}/msvc2022_64
ENV CMAKE_PREFIX_PATH=C:/Qt/${QT_VERSION}/msvc2022_64
ENV VSCMD_SKIP_SENDTELEMETRY=1

RUN New-Item -ItemType Directory -Force $env:VS_INSTALL_PATH, C:/TEMP | Out-Null; Invoke-WebRequest -Uri $env:VS_INSTALLER_URL -OutFile C:/TEMP/vs_BuildTools.exe; $installerArgs = @('--quiet', '--wait', '--norestart', '--nocache', '--installPath', $env:VS_INSTALL_PATH); $env:VS_COMPONENTS.Split(',') | ForEach-Object { $installerArgs += @('--add', $_) }; $installer = Start-Process C:/TEMP/vs_BuildTools.exe -ArgumentList $installerArgs -Wait -PassThru; if ($installer.ExitCode -notin @(0, 3010)) { throw "Visual Studio Build Tools installation failed: $($installer.ExitCode)" }; Remove-Item C:/TEMP/vs_BuildTools.exe -Force

COPY --from=qt-sdk C:/Qt C:/Qt

RUN $qtConfig = Join-Path $env:QT_ROOT 'lib\cmake\Qt6\Qt6Config.cmake'; if (-not (Test-Path $qtConfig)) { throw "Qt CMake package is missing: $qtConfig" }; if (-not (Test-Path (Join-Path $env:QT_ROOT 'lib\cmake\Qt6Svg\Qt6SvgConfig.cmake'))) { throw 'Qt SVG CMake package is missing.' }; $vsDevCmd = Join-Path $env:VS_INSTALL_PATH 'Common7\Tools\VsDevCmd.bat'; if (-not (Test-Path $vsDevCmd)) { throw 'Visual Studio Build Tools installation is incomplete.' }; Remove-Item C:/TEMP -Recurse -Force

WORKDIR C:/workspace
CMD ["powershell.exe", "-NoLogo", "-NoExit"]
