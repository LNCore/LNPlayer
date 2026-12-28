param(
    [string]$ImageName = "lnplayer-runner:2026.12",
    [string]$GitHubRunnerVersion,
    [string]$GitLabRunnerVersion,
    [string]$QtInstallerJwtToken = $env:QT_INSTALLER_JWT_TOKEN
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

if ([string]::IsNullOrWhiteSpace($QtInstallerJwtToken)) {
    throw "Set QT_INSTALLER_JWT_TOKEN in the build process environment. Qt's official online installer requires an authenticated Qt account."
}
if ([string]::IsNullOrWhiteSpace($GitHubRunnerVersion)) {
    $release = Invoke-RestMethod -Uri "https://api.github.com/repos/actions/runner/releases/latest" -Headers @{ "User-Agent" = "LNPlayer-Runner-Image" }
    $GitHubRunnerVersion = $release.tag_name.TrimStart("v")
}
if ([string]::IsNullOrWhiteSpace($GitLabRunnerVersion)) {
    $release = Invoke-RestMethod -Uri "https://gitlab.com/api/v4/projects/gitlab-org%2Fgitlab-runner/releases/permalink/latest"
    $GitLabRunnerVersion = $release.tag_name.TrimStart("v")
}
if ([string]::IsNullOrWhiteSpace($GitHubRunnerVersion) -or [string]::IsNullOrWhiteSpace($GitLabRunnerVersion)) {
    throw "Could not resolve runner agent versions."
}

if (-not (Test-Path (Join-Path $PSScriptRoot "Dockerfile"))) {
    throw "Dockerfile not found in $PSScriptRoot"
}

Write-Host "Building self-contained Windows runner image: $ImageName"
Write-Host "GitHub Actions Runner: $GitHubRunnerVersion"
Write-Host "GitLab Runner: $GitLabRunnerVersion"
Write-Host "Qt 6.12.0 MSVC 2022 x64 and Visual Studio Build Tools will be installed inside the image."
Write-Host "Qt authentication token is passed only to the intermediate Qt installation stage."

$dockerArgs = @(
    "build",
    "--isolation=hyperv",
    "--build-arg", "QT_INSTALLER_JWT_TOKEN=$QtInstallerJwtToken",
    "--build-arg", "GITHUB_RUNNER_VERSION=$GitHubRunnerVersion",
    "--build-arg", "GITLAB_RUNNER_VERSION=$GitLabRunnerVersion",
    "--tag", $ImageName,
    $PSScriptRoot
)
& docker @dockerArgs
if ($LASTEXITCODE -ne 0) { throw "docker build failed with exit code $LASTEXITCODE." }

Write-Host "Image created: $ImageName"
Write-Host "Pin these versions to reproduce the same runner-agent versions:"
Write-Host "  -GitHubRunnerVersion $GitHubRunnerVersion -GitLabRunnerVersion $GitLabRunnerVersion"
