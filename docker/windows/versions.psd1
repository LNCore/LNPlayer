@{
    # Windows container base image
    WindowsBaseImage = "mcr.microsoft.com/dotnet/framework/runtime:4.8.1-windowsservercore-ltsc2022"

    # Qt SDK
    QtVersion = "6.12.0"
    QtMsvcPackage = "qt.qt6.6120.win64_msvc2022_64"
    QtSvgPackagePattern = "qtsvg"

    # Visual Studio 2022 Build Tools
    VisualStudioInstallerUrl = "https://aka.ms/vs/17/release/vs_BuildTools.exe"
    VisualStudioInstallPath = "C:\BuildTools"
    VisualStudioComponents = @(
        "Microsoft.VisualStudio.Workload.VCTools",
        "Microsoft.VisualStudio.Component.VC.Tools.x86.x64",
        "Microsoft.VisualStudio.Component.VC.CMake.Project",
        "Microsoft.VisualStudio.Component.Git",
        "Microsoft.VisualStudio.Component.Windows11SDK.26100"
    )
    WindowsSdkVersion = "10.0.26100"

    # Image default
    ImageName = "lnplayer-build-env:2026.12"
}
