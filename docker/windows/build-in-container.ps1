param(
    [ValidateSet("Debug", "Release", "RelWithDebInfo", "MinSizeRel")]
    [string]$Configuration = "Release",
    [switch]$EnableTests
)

$ErrorActionPreference = "Stop"
$sourceDir = "C:\src"
$buildDir = "C:\build"
$qtRoot = $env:QT_ROOT
$ffmpegRoot = Join-Path $sourceDir "3rd_cache\ffmpeg"
$vsDevCmd = "C:\BuildTools\Common7\Tools\VsDevCmd.bat"

if (-not (Test-Path (Join-Path $sourceDir "CMakeLists.txt"))) {
    throw "Source mount is invalid: C:\src\CMakeLists.txt was not found."
}
if (-not (Test-Path (Join-Path $qtRoot "lib\cmake\Qt6\Qt6Config.cmake"))) {
    throw "Qt 6.12 MSVC x64 package is incomplete: $qtRoot"
}
if (-not (Test-Path $vsDevCmd)) {
    throw "Visual Studio Developer environment script was not found: $vsDevCmd"
}

$environmentLines = & cmd.exe /d /s /c "`"$vsDevCmd`" -arch=x64 -host_arch=x64 && set"
if ($LASTEXITCODE -ne 0) {
    throw "VsDevCmd failed with exit code $LASTEXITCODE."
}
foreach ($line in $environmentLines) {
    if ($line -match "^([^=]+)=(.*)$") {
        Set-Item -Path "Env:$($matches[1])" -Value $matches[2]
    }
}

$testsValue = if ($EnableTests) { "ON" } else { "OFF" }
New-Item -ItemType Directory -Force $buildDir | Out-Null

Write-Host "Configuring LNPlayer ($Configuration)..."
& cmake -S $sourceDir -B $buildDir -G Ninja "-DCMAKE_BUILD_TYPE=$Configuration" "-DCMAKE_PREFIX_PATH=$qtRoot" "-DLNPLAYER_FFMPEG_ROOT=$ffmpegRoot" "-DLNPLAYER_DOWNLOAD_FFMPEG=ON" "-DLNPLAYER_BUILD_TESTS=$testsValue"
if ($LASTEXITCODE -ne 0) {
    throw "CMake configure failed with exit code $LASTEXITCODE."
}

Write-Host "Building LNPlayer..."
& cmake --build $buildDir --parallel
if ($LASTEXITCODE -ne 0) {
    throw "LNPlayer build failed with exit code $LASTEXITCODE."
}

if ($EnableTests) {
    Write-Host "Running CTest..."
    & ctest --test-dir $buildDir --output-on-failure
    if ($LASTEXITCODE -ne 0) {
        throw "CTest failed with exit code $LASTEXITCODE."
    }
}
Write-Host "Build completed. Artifacts are under C:\build."
