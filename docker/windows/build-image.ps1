param([string]$ImageName)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"
$configPath = Join-Path $PSScriptRoot "versions.psd1"
if (-not (Test-Path $configPath)) { throw "Version configuration not found: $configPath" }
$config = Import-PowerShellDataFile -Path $configPath
if ([string]::IsNullOrWhiteSpace($ImageName)) { $ImageName = $config.ImageName }
$qtToken = $env:QT_INSTALLER_JWT_TOKEN
if ([string]::IsNullOrWhiteSpace($qtToken)) { throw "Set QT_INSTALLER_JWT_TOKEN in this PowerShell process. Qt's official online installer requires account authentication." }
$dockerfile = Join-Path $PSScriptRoot "Dockerfile"
if (-not (Test-Path $dockerfile)) { throw "Dockerfile not found: $dockerfile" }
$components = $config.VisualStudioComponents -join ","
$dockerArgs = @(
    "build", "--isolation=hyperv",
    "--build-arg", "WINDOWS_BASE_IMAGE=$($config.WindowsBaseImage)",
    "--build-arg", "QT_INSTALLER_JWT_TOKEN=$qtToken",
    "--build-arg", "QT_VERSION=$($config.QtVersion)",
    "--build-arg", "QT_MSVC_PACKAGE=$($config.QtMsvcPackage)",
    "--build-arg", "QT_SVG_PACKAGE_PATTERN=$($config.QtSvgPackagePattern)",
    "--build-arg", "VS_INSTALLER_URL=$($config.VisualStudioInstallerUrl)",
    "--build-arg", "VS_INSTALL_PATH=$($config.VisualStudioInstallPath)",
    "--build-arg", "VS_COMPONENTS=$components",
    "--build-arg", "CMAKE_VERSION=$($config.CMakeVersion)",
    "--build-arg", "CMAKE_INSTALL_PATH=$($config.CMakeInstallPath)",
    "--build-arg", "CMAKE_ARCHIVE_URL=$($config.CMakeArchiveUrl)",
    "--build-arg", "CMAKE_CHECKSUM_URL=$($config.CMakeChecksumUrl)",
    "--build-arg", "NINJA_VERSION=$($config.NinjaVersion)",
    "--build-arg", "NINJA_INSTALL_PATH=$($config.NinjaInstallPath)",
    "--build-arg", "NINJA_ARCHIVE_URL=$($config.NinjaArchiveUrl)",
    "--build-arg", "NINJA_SHA256=$($config.NinjaSha256)",
    "--build-arg", "NSIS_VERSION=$($config.NsisVersion)",
    "--build-arg", "NSIS_INSTALL_PATH=$($config.NsisInstallPath)",
    "--build-arg", "NSIS_INSTALLER_URL=$($config.NsisInstallerUrl)",
    "--build-arg", "FFMPEG_VERSION=$($config.FfmpegVersion)",
    "--build-arg", "FFMPEG_LICENSE=$($config.FfmpegLicense)",
    "--build-arg", "FFMPEG_ARCHIVE_URL=$($config.FfmpegArchiveUrl)",
    "--build-arg", "FFMPEG_SHA256=$($config.FfmpegSha256)",
    "--build-arg", "FFMPEG_INSTALL_PATH=$($config.FfmpegInstallPath)",
    "--tag", $ImageName, $PSScriptRoot
)
Write-Host "Building Windows development environment: $ImageName"
Write-Host "Windows base: $($config.WindowsBaseImage)"
Write-Host "Qt: $($config.QtVersion) MSVC 2022 x64 + SVG"
Write-Host "CMake: $($config.CMakeVersion)"
Write-Host "Ninja: $($config.NinjaVersion)"
Write-Host "NSIS: $($config.NsisVersion)"
Write-Host "FFmpeg: $($config.FfmpegVersion) x64 shared $($config.FfmpegLicense)"
Write-Host "Visual Studio components: $($config.VisualStudioComponents -join ', ')"
Write-Warning "Qt authentication is passed as a Docker build argument. Use a short-lived token on a trusted build host."
& docker @dockerArgs
if ($LASTEXITCODE -ne 0) { throw "docker build failed with exit code $LASTEXITCODE." }
Write-Host "Build environment image created: $ImageName"
