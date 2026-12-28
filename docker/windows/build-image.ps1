param(
    [string]$QtRoot = "D:\EVR\QT\6.12.0\msvc2022_64",
    [string]$ImageName = "lnplayer-build:2026.12"
)

$ErrorActionPreference = "Stop"
$qtConfig = Join-Path $QtRoot "lib\cmake\Qt6\Qt6Config.cmake"
if (-not (Test-Path $qtConfig)) {
    throw "Qt 6.12 MSVC x64 was not found at '$QtRoot'. Expected '$qtConfig'."
}

$context = Join-Path $env:TEMP ("lnplayer-image-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Force $context | Out-Null

try {
    Copy-Item (Join-Path $PSScriptRoot "Dockerfile") (Join-Path $context "Dockerfile")
    Copy-Item (Join-Path $PSScriptRoot "build-in-container.ps1") (Join-Path $context "build-in-container.ps1")
    Write-Host "Staging Qt 6.12 MSVC x64 into a temporary Docker build context..."
    New-Item -ItemType Directory -Force (Join-Path $context "Qt") | Out-Null
    Copy-Item (Join-Path $QtRoot "*") (Join-Path $context "Qt") -Recurse -Force

    Write-Host "Building $ImageName. The first build installs Visual Studio Build Tools inside the image."
    & docker build --isolation=hyperv --memory 4GB --tag $ImageName $context
    if ($LASTEXITCODE -ne 0) {
        throw "docker build failed with exit code $LASTEXITCODE."
    }
    Write-Host "Image created: $ImageName"
}
finally {
    Remove-Item $context -Recurse -Force -ErrorAction SilentlyContinue
}
