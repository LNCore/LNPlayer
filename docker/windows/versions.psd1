@{
    WindowsBaseImage = "mcr.microsoft.com/dotnet/framework/runtime:4.8.1-windowsservercore-ltsc2022"
    QtVersion = "6.12.0"
    QtMsvcPackage = "qt.qt6.6120.win64_msvc2022_64"
    QtSvgPackagePattern = "qtsvg"
    VisualStudioInstallerUrl = "https://aka.ms/vs/17/release/vs_BuildTools.exe"
    VisualStudioInstallPath = "C:\BuildTools"
    VisualStudioComponents = @(
        "Microsoft.VisualStudio.Workload.VCTools",
        "Microsoft.VisualStudio.Component.VC.Tools.x86.x64",
        "Microsoft.VisualStudio.Component.Git",
        "Microsoft.VisualStudio.Component.VC.CMake.Project",
        "Microsoft.VisualStudio.Component.Windows11SDK.26100",
        "Microsoft.VisualStudio.Component.VC.Redist.14.Latest"
    )
    CMakeVersion = "4.3.5"
    CMakeInstallPath = "C:\Tools\CMake"
    CMakeArchiveUrl = "https://github.com/Kitware/CMake/releases/download/v4.3.5/cmake-4.3.5-windows-x86_64.zip"
    CMakeChecksumUrl = "https://github.com/Kitware/CMake/releases/download/v4.3.5/cmake-4.3.5-SHA-256.txt"
    NinjaVersion = "1.13.2"
    NinjaInstallPath = "C:\Tools\Ninja"
    NinjaArchiveUrl = "https://github.com/ninja-build/ninja/releases/download/v1.13.2/ninja-win.zip"
    NinjaSha256 = "07fc8261b42b20e71d1720b39068c2e14ffcee6396b76fb7a795fb460b78dc65"
    NsisVersion = "3.13"
    NsisInstallPath = "C:\Tools\NSIS"
    NsisInstallerUrl = "https://downloads.sourceforge.net/project/nsis/NSIS%203/3.13/nsis-3.13-setup.exe"
    FfmpegVersion = "8.1.2"
    FfmpegLicense = "lgpl"
    FfmpegArchiveUrl = "https://github.com/System233/ffmpeg-msvc-prebuilt/releases/download/ffmpeg-8.1.2/ffmpeg-8.1.2_x64-windows-shared-lgpl.zip"
    FfmpegSha256 = "9aa07ea8d428ae9d9f1e6eb8fb7f8ec6aa916ac501e13785b21f371be7412526"
    FfmpegInstallPath = "C:\SDK\ffmpeg"
    ImageName = "lnplayer-build-env:2026.12"
}
