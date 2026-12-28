param(
    [string]$QtRoot = "D:\EVR\QT\6.12.0\msvc2022_64",
    [string]$ImageName = "lnplayer-runner:2026.12",
    [string]$GitHubRunnerVersion,
    [string]$GitLabRunnerVersion
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

$qtConfig = Join-Path $QtRoot "lib\cmake\Qt6\Qt6Config.cmake"
if (-not (Test-Path $qtConfig)) { throw "Qt 6.12 MSVC x64 was not found at '$QtRoot'." }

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

$context = Join-Path $env:TEMP ("lnplayer-runner-image-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Force $context | Out-Null

try {
    Copy-Item (Join-Path $PSScriptRoot "Dockerfile") (Join-Path $context "Dockerfile")
    Copy-Item (Join-Path $PSScriptRoot "entrypoint.ps1") (Join-Path $context "entrypoint.ps1")
    New-Item -ItemType Directory -Force (Join-Path $context "Qt"), (Join-Path $context "GitHubRunner") | Out-Null
    Write-Host "Staging Qt 6.12.0 MSVC x64..."
    Copy-Item (Join-Path $QtRoot "*") (Join-Path $context "Qt") -Recurse -Force

    $githubArchive = Join-Path $context "github-runner.zip"
    $githubUrl = "https://github.com/actions/runner/releases/download/v$GitHubRunnerVersion/actions-runner-win-x64-$GitHubRunnerVersion.zip"
    Write-Host "Downloading GitHub Actions Runner $GitHubRunnerVersion..."
    Invoke-WebRequest -Uri $githubUrl -OutFile $githubArchive
    Expand-Archive -Path $githubArchive -DestinationPath (Join-Path $context "GitHubRunner") -Force
    Remove-Item $githubArchive -Force

    $gitlabBinary = Join-Path $context "gitlab-runner.exe"
    $gitlabUrl = "https://gitlab-runner-downloads.s3.amazonaws.com/v$GitLabRunnerVersion/binaries/gitlab-runner-windows-amd64.exe"
    Write-Host "Downloading GitLab Runner $GitLabRunnerVersion..."
    Invoke-WebRequest -Uri $gitlabUrl -OutFile $gitlabBinary

    Write-Host "Building image $ImageName..."
    & docker build --isolation=hyperv --tag $ImageName $context
    if ($LASTEXITCODE -ne 0) { throw "docker build failed with exit code $LASTEXITCODE." }
    Write-Host "Image created: $ImageName"
    Write-Host "GitHub Actions Runner: $GitHubRunnerVersion"
    Write-Host "GitLab Runner: $GitLabRunnerVersion"
}
finally {
    Remove-Item $context -Recurse -Force -ErrorAction SilentlyContinue
}
