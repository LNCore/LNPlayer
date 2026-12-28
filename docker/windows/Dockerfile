ARG WINDOWS_BASE_IMAGE
FROM ${WINDOWS_BASE_IMAGE} AS qt-sdk

ARG QT_INSTALLER_JWT_TOKEN
ARG QT_VERSION
ARG QT_MSVC_PACKAGE
ARG QT_SVG_PACKAGE_PATTERN

SHELL ["powershell.exe", "-NoLogo", "-ExecutionPolicy", "Bypass", "-Command", "$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue';"]

RUN if ([string]::IsNullOrWhiteSpace($env:QT_INSTALLER_JWT_TOKEN)) { throw 'QT_INSTALLER_JWT_TOKEN build argument is required.' }; $index = Invoke-WebRequest -Uri 'https://download.qt.io/official_releases/online_installers/' -UseBasicParsing; $installerMatches = [regex]::Matches($index.Content, 'qt-unified-windows-x64-([0-9.]+)-online\.exe'); if ($installerMatches.Count -eq 0) { throw 'Could not resolve the official Qt Windows online installer.' }; $installerVersion = (@($installerMatches | ForEach-Object { [version]$_.Groups[1].Value } | Sort-Object -Descending)[0]).ToString(); $installerName = "qt-unified-windows-x64-$installerVersion-online.exe"; Invoke-WebRequest -Uri "https://download.qt.io/official_releases/online_installers/$installerName" -OutFile C:/qt-online-installer.exe; $qtPackageVersion = $env:QT_VERSION.Replace(".", ""); $searchOutput = & C:/qt-online-installer.exe search ".*$qtPackageVersion.*$env:QT_SVG_PACKAGE_PATTERN.*"; if ($LASTEXITCODE -ne 0) { throw 'Qt installer package query failed.' }; $packageMatch = [regex]::Match(($searchOutput -join [Environment]::NewLine), '(?s)<availablepackages>.*?</availablepackages>'); if (-not $packageMatch.Success) { throw 'Qt installer returned no parseable package list.' }; $packageXml = [xml]$packageMatch.Value; $svgPackage = @($packageXml.availablepackages.package | Where-Object { $_.name -match $env:QT_SVG_PACKAGE_PATTERN } | Select-Object -First 1); if ($svgPackage.Count -eq 0) { throw 'Qt SVG package was not found.' }; $qtPackages = @($env:QT_MSVC_PACKAGE, $svgPackage[0].name); $qtArguments = @('--root', 'C:\Qt', '--accept-licenses', '--accept-obligations', '--default-answer', '--confirm-command', '--no-default-installations', '--no-force-installations', 'install') + $qtPackages; $qtInstaller = Start-Process C:/qt-online-installer.exe -ArgumentList $qtArguments -Wait -PassThru; if ($qtInstaller.ExitCode -ne 0) { throw "Qt installation failed: $($qtInstaller.ExitCode)." }; if (-not (Test-Path "C:\Qt\$env:QT_VERSION\msvc2022_64\lib\cmake\Qt6\Qt6Config.cmake")) { throw 'Qt MSVC package installation is incomplete.' }; Remove-Item C:/qt-online-installer.exe -Force; Remove-Item 'C:\Users\ContainerAdministrator\AppData\Roaming\Qt\qtaccount.ini' -Force -ErrorAction SilentlyContinue

ARG WINDOWS_BASE_IMAGE
FROM ${WINDOWS_BASE_IMAGE} AS build-environment

ARG QT_VERSION
ARG VS_INSTALLER_URL
ARG VS_INSTALL_PATH
ARG VS_COMPONENTS
ARG CMAKE_VERSION
ARG CMAKE_INSTALL_PATH
ARG CMAKE_ARCHIVE_URL
ARG CMAKE_CHECKSUM_URL
ARG NINJA_VERSION
ARG NINJA_INSTALL_PATH
ARG NINJA_ARCHIVE_URL
ARG NINJA_SHA256
ARG NSIS_VERSION
ARG NSIS_INSTALL_PATH
ARG NSIS_INSTALLER_URL
ARG FFMPEG_VERSION
ARG FFMPEG_LICENSE
ARG FFMPEG_ARCHIVE_URL
ARG FFMPEG_SHA256
ARG FFMPEG_INSTALL_PATH

ENV QT_ROOT=C:/Qt/${QT_VERSION}/msvc2022_64
ENV CMAKE_PREFIX_PATH=C:/Qt/${QT_VERSION}/msvc2022_64
ENV Qt6_DIR=C:/Qt/${QT_VERSION}/msvc2022_64/lib/cmake/Qt6
ENV LNPLAYER_FFMPEG_ROOT=${FFMPEG_INSTALL_PATH}
ENV LNPLAYER_FFMPEG_VERSION=${FFMPEG_VERSION}
ENV LNPLAYER_FFMPEG_LICENSE=${FFMPEG_LICENSE}
ENV LNPLAYER_FFMPEG_SHA256=${FFMPEG_SHA256}
ENV VSCMD_SKIP_SENDTELEMETRY=1

RUN New-Item -ItemType Directory -Force $env:VS_INSTALL_PATH, C:/TEMP, C:/Tools | Out-Null; Invoke-WebRequest -Uri $env:VS_INSTALLER_URL -OutFile C:/TEMP/vs_BuildTools.exe; $installerArgs = @('--quiet', '--wait', '--norestart', '--nocache', '--installPath', $env:VS_INSTALL_PATH); $env:VS_COMPONENTS.Split(',') | ForEach-Object { $installerArgs += @('--add', $_) }; $installer = Start-Process C:/TEMP/vs_BuildTools.exe -ArgumentList $installerArgs -Wait -PassThru; if ($installer.ExitCode -notin @(0, 3010)) { throw "Visual Studio Build Tools installation failed: $($installer.ExitCode)" }; Remove-Item C:/TEMP/vs_BuildTools.exe -Force

RUN $cmakeArchiveName = Split-Path $env:CMAKE_ARCHIVE_URL -Leaf; $cmakeArchive = "C:/TEMP/$cmakeArchiveName"; $checksumFile = 'C:/TEMP/cmake-SHA-256.txt'; Invoke-WebRequest -Uri $env:CMAKE_ARCHIVE_URL -OutFile $cmakeArchive; Invoke-WebRequest -Uri $env:CMAKE_CHECKSUM_URL -OutFile $checksumFile; $checksumLine = Get-Content $checksumFile | Where-Object { $_ -match [regex]::Escape($cmakeArchiveName) } | Select-Object -First 1; if (-not $checksumLine -or $checksumLine -notmatch '([A-Fa-f0-9]{64})') { throw 'CMake official SHA-256 entry was not found.' }; $expectedCMakeHash = $Matches[1].ToLowerInvariant(); $actualCMakeHash = (Get-FileHash -Algorithm SHA256 $cmakeArchive).Hash.ToLowerInvariant(); if ($actualCMakeHash -ne $expectedCMakeHash) { throw "CMake archive SHA-256 mismatch: $actualCMakeHash" }; Expand-Archive -Path $cmakeArchive -DestinationPath C:/TEMP/cmake -Force; $cmakeDirectory = Get-ChildItem C:/TEMP/cmake -Directory | Select-Object -First 1; if (-not $cmakeDirectory) { throw 'CMake archive layout is unexpected.' }; Move-Item $cmakeDirectory.FullName $env:CMAKE_INSTALL_PATH; Remove-Item $cmakeArchive, $checksumFile -Force; Invoke-WebRequest -Uri $env:NINJA_ARCHIVE_URL -OutFile C:/TEMP/ninja.zip; $ninjaHash = (Get-FileHash -Algorithm SHA256 C:/TEMP/ninja.zip).Hash.ToLowerInvariant(); if ($ninjaHash -ne $env:NINJA_SHA256) { throw "Ninja archive SHA-256 mismatch: $ninjaHash" }; New-Item -ItemType Directory -Force $env:NINJA_INSTALL_PATH | Out-Null; Expand-Archive -Path C:/TEMP/ninja.zip -DestinationPath $env:NINJA_INSTALL_PATH -Force; Remove-Item C:/TEMP/ninja.zip -Force; Invoke-WebRequest -Uri $env:NSIS_INSTALLER_URL -OutFile C:/TEMP/nsis-setup.exe; $nsisInstaller = Start-Process C:/TEMP/nsis-setup.exe -ArgumentList @('/S', "/D=$env:NSIS_INSTALL_PATH") -Wait -PassThru; if ($nsisInstaller.ExitCode -ne 0) { throw "NSIS installation failed: $($nsisInstaller.ExitCode)" }; $nsisVersionOutput = & (Join-Path $env:NSIS_INSTALL_PATH 'makensis.exe') /VERSION; if (($nsisVersionOutput -join '') -notmatch [regex]::Escape($env:NSIS_VERSION)) { throw "Unexpected NSIS version: $nsisVersionOutput" }; Remove-Item C:/TEMP/nsis-setup.exe -Force

RUN New-Item -ItemType Directory -Force $env:FFMPEG_INSTALL_PATH | Out-Null; Invoke-WebRequest -Uri $env:FFMPEG_ARCHIVE_URL -OutFile C:/TEMP/ffmpeg.zip; $ffmpegHash = (Get-FileHash -Algorithm SHA256 C:/TEMP/ffmpeg.zip).Hash.ToLowerInvariant(); if ($ffmpegHash -ne $env:FFMPEG_SHA256) { throw "FFmpeg archive SHA-256 mismatch: $ffmpegHash" }; Expand-Archive -Path C:/TEMP/ffmpeg.zip -DestinationPath $env:FFMPEG_INSTALL_PATH -Force; Remove-Item C:/TEMP/ffmpeg.zip -Force; if (-not (Test-Path (Join-Path $env:FFMPEG_INSTALL_PATH 'include\libavformat\avformat.h'))) { throw 'FFmpeg SDK headers are missing.' }; if (-not (Get-ChildItem (Join-Path $env:FFMPEG_INSTALL_PATH 'lib') -Filter 'avformat*.lib')) { throw 'FFmpeg import libraries are missing.' }; if (-not (Get-ChildItem (Join-Path $env:FFMPEG_INSTALL_PATH 'bin') -Filter 'avformat*.dll')) { throw 'FFmpeg runtime DLLs are missing.' }; $ffmpegVersionOutput = & (Join-Path $env:FFMPEG_INSTALL_PATH 'bin\ffmpeg.exe') -version | Select-Object -First 1; if ($ffmpegVersionOutput -notmatch [regex]::Escape($env:FFMPEG_VERSION)) { throw "Unexpected FFmpeg version: $ffmpegVersionOutput" }

COPY --from=qt-sdk C:/Qt C:/Qt

RUN $qtConfig = Join-Path $env:QT_ROOT 'lib\cmake\Qt6\Qt6Config.cmake'; if (-not (Test-Path $qtConfig)) { throw "Qt CMake package is missing: $qtConfig" }; if (-not (Test-Path (Join-Path $env:QT_ROOT 'lib\cmake\Qt6Svg\Qt6SvgConfig.cmake'))) { throw 'Qt SVG CMake package is missing.' }; if (-not (Test-Path (Join-Path $env:QT_ROOT 'lib\cmake\Qt6Widgets\Qt6WidgetsConfig.cmake'))) { throw 'Qt Widgets CMake package is missing.' }; if (-not (Test-Path (Join-Path $env:QT_ROOT 'bin\windeployqt.exe'))) { throw 'Qt windeployqt deployment tool is missing.' }; $nmakeExe = Get-ChildItem (Join-Path $env:VS_INSTALL_PATH 'VC\Tools\MSVC\*\bin\Hostx64\x64\nmake.exe') | Select-Object -First 1; if (-not $nmakeExe) { throw 'NMake is missing from the MSVC toolset.' }; if (-not (Get-Command curl.exe -ErrorAction SilentlyContinue)) { throw 'curl.exe is missing from the Windows base image.' }; $clCompiler = Get-ChildItem (Join-Path $env:VS_INSTALL_PATH 'VC\Tools\MSVC\*\bin\Hostx64\x64\cl.exe') | Select-Object -First 1; if (-not $clCompiler) { throw 'MSVC x64 compiler is missing.' }; $gitExe = Join-Path $env:VS_INSTALL_PATH 'Common7\IDE\CommonExtensions\Microsoft\TeamFoundation\Team Explorer\Git\cmd\git.exe'; if (-not (Test-Path $gitExe)) { throw 'Visual Studio Git component is missing.' }; $vsDevCmd = Join-Path $env:VS_INSTALL_PATH 'Common7\Tools\VsDevCmd.bat'; if (-not (Test-Path $vsDevCmd)) { throw 'Visual Studio Build Tools installation is incomplete.' }; if (-not (Test-Path (Join-Path $env:CMAKE_INSTALL_PATH 'bin/cmake.exe'))) { throw 'CMake executable is missing.' }; if (-not (Test-Path (Join-Path $env:NINJA_INSTALL_PATH 'ninja.exe'))) { throw 'Ninja executable is missing.' }; $cmakeVersionOutput = & (Join-Path $env:CMAKE_INSTALL_PATH 'bin/cmake.exe') --version | Select-Object -First 1; if ($cmakeVersionOutput -notmatch [regex]::Escape($env:CMAKE_VERSION)) { throw "Unexpected CMake version: $cmakeVersionOutput" }; $ninjaVersionOutput = & (Join-Path $env:NINJA_INSTALL_PATH 'ninja.exe') --version; if (($ninjaVersionOutput -join '') -ne $env:NINJA_VERSION) { throw "Unexpected Ninja version: $ninjaVersionOutput" }; Remove-Item C:/TEMP -Recurse -Force

ENV PATH="${CMAKE_INSTALL_PATH}/bin;${NINJA_INSTALL_PATH};${NSIS_INSTALL_PATH};${VS_INSTALL_PATH}/Common7/IDE/CommonExtensions/Microsoft/TeamFoundation/Team Explorer/Git/cmd;${QT_ROOT}/bin;${FFMPEG_INSTALL_PATH}/bin;${PATH}"
WORKDIR C:/workspace
CMD ["powershell.exe", "-NoLogo", "-NoExit"]
