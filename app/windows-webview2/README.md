# Windows WebView2 app

This is the native Windows shell for the standalone app. It uses the Microsoft Edge WebView2 control instead of launching Edge in app mode, so there is no local HTTP server and no port.

## Requirement

- Windows 10/11 x64
- Microsoft Edge WebView2 Runtime (installed with current Edge)
- .NET Framework 4.8 `csc.exe` (included with Windows)
- WebView2 SDK NuGet package `Microsoft.Web.WebView2` version `1.0.3912.50`

## SDK setup

Put the extracted NuGet package under:

```
tools/webview2/sdk3912/
  lib/net462/Microsoft.Web.WebView2.Core.dll
  lib/net462/Microsoft.Web.WebView2.WinForms.dll
  runtimes/win-x64/native/WebView2Loader.dll
```

Then run:

```powershell
powershell -ExecutionPolicy Bypass -File app/windows-webview2/build.ps1
```

Output: `dist/windows/YunjianWebView2/`. Keep the DLLs beside `Yunjian.exe`.

The app copies the embedded `app/web` assets into `YunjianData\web-1.3.1`, maps them to `https://app.local`, and stores its WebView2 profile under `%LOCALAPPDATA%\YunjianPlayer\webview2`.

## Self-test

The build runs `Yunjian.exe --self-test --data-dir <temp>`, which extracts the assets and checks the WebView2 runtime without showing a window.
