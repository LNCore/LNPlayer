param(
    [ValidateSet("Debug", "Release", "RelWithDebInfo", "MinSizeRel")]
    [string]$Configuration = "Release",
    [switch]$EnableTests,
    [string]$ImageName = "lnplayer-build:2026.12"
)

$ErrorActionPreference = "Stop"
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$buildRoot = Join-Path $repoRoot ".docker-build\build"
New-Item -ItemType Directory -Force $buildRoot | Out-Null

$arguments = @(
    "run", "--rm", "--isolation=hyperv",
    "--mount", "type=bind,source=$repoRoot,target=C:\src",
    "--mount", "type=bind,source=$buildRoot,target=C:\build",
    $ImageName,
    "-Configuration", $Configuration
)
if ($EnableTests) {
    $arguments += "-EnableTests"
}

Write-Host "Building LNPlayer in Docker image $ImageName..."
& docker @arguments
if ($LASTEXITCODE -ne 0) {
    throw "Container build failed with exit code $LASTEXITCODE."
}
