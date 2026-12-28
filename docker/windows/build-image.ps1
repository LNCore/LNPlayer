param(
    [string]$ImageName
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

$configPath = Join-Path $PSScriptRoot "versions.psd1"
if (-not (Test-Path $configPath)) { throw "Version configuration not found: $configPath" }
$config = Import-PowerShellDataFile -Path $configPath
if ([string]::IsNullOrWhiteSpace($ImageName)) { $ImageName = $config.ImageName }

$qtToken = $env:QT_INSTALLER_JWT_TOKEN
if ([string]::IsNullOrWhiteSpace($qtToken)) {
    throw "Set QT_INSTALLER_JWT_TOKEN in this PowerShell process. Qt's official online installer requires account authentication."
}

$dockerfile = Join-Path $PSScriptRoot "Dockerfile"
if (-not (Test-Path $dockerfile)) { throw "Dockerfile not found: $dockerfile" }

$components = $config.VisualStudioComponents -join ","
$dockerArgs = @(
    "build",
    "--isolation=hyperv",
    "--build-arg", "WINDOWS_BASE_IMAGE=$($config.WindowsBaseImage)",
    "--build-arg", "QT_INSTALLER_JWT_TOKEN=$qtToken",
    "--build-arg", "QT_VERSION=$($config.QtVersion)",
    "--build-arg", "QT_MSVC_PACKAGE=$($config.QtMsvcPackage)",
    "--build-arg", "QT_SVG_PACKAGE_PATTERN=$($config.QtSvgPackagePattern)",
    "--build-arg", "VS_INSTALLER_URL=$($config.VisualStudioInstallerUrl)",
    "--build-arg", "VS_INSTALL_PATH=$($config.VisualStudioInstallPath)",
    "--build-arg", "VS_COMPONENTS=$components",
    "--build-arg", "WINDOWS_SDK_VERSION=$($config.WindowsSdkVersion)",
    "--tag", $ImageName,
    $PSScriptRoot
)

Write-Host "Building Windows development environment: $ImageName"
Write-Host "Windows base: $($config.WindowsBaseImage)"
Write-Host "Qt: $($config.QtVersion) MSVC 2022 x64 + SVG"
Write-Host "Windows SDK: $($config.WindowsSdkVersion)"
Write-Host "Visual Studio components: $($config.VisualStudioComponents -join ', ')"
Write-Warning "Qt authentication is passed as a Docker build argument. Use a short-lived token on a trusted build host."

& docker @dockerArgs
if ($LASTEXITCODE -ne 0) { throw "docker build failed with exit code $LASTEXITCODE." }

Write-Host "Build environment image created: $ImageName"
