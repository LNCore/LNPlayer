param()

$ErrorActionPreference = "Stop"
$stateDir = "C:\runner-state"
New-Item -ItemType Directory -Force $stateDir | Out-Null

$vsDevCmd = "C:\BuildTools\Common7\Tools\VsDevCmd.bat"
if (-not (Test-Path $vsDevCmd)) { throw "Visual Studio Build Tools environment script is missing: $vsDevCmd" }
$devCommand = '"' + $vsDevCmd + '" -arch=x64 -host_arch=x64 && set'
$environmentLines = & cmd.exe /d /c $devCommand
if ($LASTEXITCODE -ne 0) { throw "VsDevCmd failed with exit code $LASTEXITCODE." }
foreach ($line in $environmentLines) {
    if ($line -match "^([^=]+)=(.*)$") { Set-Item -Path "Env:$($matches[1])" -Value $matches[2] }
}
if (-not [string]::IsNullOrWhiteSpace($env:QT_ROOT)) { $env:PATH = "$env:QT_ROOT\bin;$env:PATH" }

$provider = $env:RUNNER_PROVIDER
if ([string]::IsNullOrWhiteSpace($provider)) { $provider = "github" }
$provider = $provider.ToLowerInvariant()

switch ($provider) {
    "github" {
        $runnerDir = $stateDir
        if (-not (Test-Path (Join-Path $runnerDir "config.cmd"))) {
            Copy-Item -Path "C:\runner\github\*" -Destination $runnerDir -Recurse -Force
        }
        if (-not (Test-Path (Join-Path $runnerDir "config.cmd"))) { throw "GitHub Actions runner files are missing from the image." }

        if (-not (Test-Path (Join-Path $runnerDir ".runner"))) {
            foreach ($name in @("GITHUB_URL", "GITHUB_TOKEN")) {
                if ([string]::IsNullOrWhiteSpace([Environment]::GetEnvironmentVariable($name))) { throw "$name must be provided when starting a GitHub runner." }
            }
            $runnerName = $env:RUNNER_NAME
            if ([string]::IsNullOrWhiteSpace($runnerName)) { $runnerName = $env:COMPUTERNAME }
            $labels = $env:GITHUB_LABELS
            if ([string]::IsNullOrWhiteSpace($labels)) { $labels = "self-hosted,Windows,X64,LNPlayer,MSVC2022,Qt6" }
            $configArgs = @("--unattended", "--url", $env:GITHUB_URL, "--token", $env:GITHUB_TOKEN, "--name", $runnerName, "--labels", $labels, "--work", (Join-Path $stateDir "_work"), "--replace")
            if ($env:GITHUB_EPHEMERAL -eq "true") { $configArgs += "--ephemeral" }
            Push-Location $runnerDir
            try {
                & .\config.cmd @configArgs
                if ($LASTEXITCODE -ne 0) { throw "GitHub runner configuration failed: $LASTEXITCODE" }
            }
            finally { Pop-Location }
        }
        Write-Host "Starting GitHub Actions runner in foreground..."
        Push-Location $runnerDir
        try { & .\run.cmd; exit $LASTEXITCODE }
        finally { Pop-Location }
    }

    "gitlab" {
        $runnerExe = "C:\runner\gitlab-runner.exe"
        $configPath = Join-Path $stateDir "config.toml"
        if (-not (Test-Path $runnerExe)) { throw "GitLab Runner executable is missing from the image." }
        if (-not (Test-Path $configPath)) {
            foreach ($name in @("GITLAB_URL", "GITLAB_RUNNER_TOKEN")) {
                if ([string]::IsNullOrWhiteSpace([Environment]::GetEnvironmentVariable($name))) { throw "$name must be provided when starting a GitLab runner." }
            }
            $runnerName = $env:RUNNER_NAME
            if ([string]::IsNullOrWhiteSpace($runnerName)) { $runnerName = $env:COMPUTERNAME }
            $tags = $env:GITLAB_TAGS
            if ([string]::IsNullOrWhiteSpace($tags)) { $tags = "windows,docker,lnplayer,msvc2022,qt6" }
            $registerArgs = @("register", "--non-interactive", "--config", $configPath, "--url", $env:GITLAB_URL, "--token", $env:GITLAB_RUNNER_TOKEN, "--executor", "shell", "--shell", "powershell", "--description", $runnerName, "--tag-list", $tags)
            & $runnerExe @registerArgs
            if ($LASTEXITCODE -ne 0) { throw "GitLab runner registration failed: $LASTEXITCODE" }
        }
        $workingDir = Join-Path $stateDir "builds"
        New-Item -ItemType Directory -Force $workingDir | Out-Null
        Write-Host "Starting GitLab Runner shell executor in foreground..."
        & $runnerExe run --config $configPath --working-directory $workingDir
        exit $LASTEXITCODE
    }

    default { throw "Unsupported RUNNER_PROVIDER '$provider'. Use 'github' or 'gitlab'." }
}
