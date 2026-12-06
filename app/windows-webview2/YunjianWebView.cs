using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal static class YunjianWebView
{
    private const string WebVersion = "1.3.1";
    private const string WebHost = "app.local";
    private const string ResourceName = "YunjianWeb.zip";

    private static string dataRoot;
    private static string webRoot;

    [STAThread]
    private static int Main(string[] args)
    {
        bool selfTest = args != null && Array.IndexOf(args, "--self-test") >= 0;
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);

        bool created;
        using (Mutex mutex = new Mutex(false, @"Local\Yunjian.Player.WebView2", out created))
        {
            if (!created)
            {
                if (!selfTest) MessageBox.Show("云笺已经在运行。", "云笺", MessageBoxButtons.OK, MessageBoxIcon.Information);
                return 0;
            }

            try
            {
                dataRoot = SelectDataRoot(args);
                webRoot = Path.Combine(dataRoot, "web-" + WebVersion);
                ExtractWeb();
                if (selfTest)
                {
                    string version = CoreWebView2Environment.GetAvailableBrowserVersionString();
                    string index = File.ReadAllText(Path.Combine(webRoot, "index.html"));
                    bool ok = index.Contains("云笺") && File.Exists(Path.Combine(webRoot, "client.js"))
                        && File.Exists(Path.Combine(webRoot, "fonts", "MaShanZheng-Regular.ttf"));
                    File.WriteAllText(Path.Combine(dataRoot, "self-test.log"),
                        (ok ? "OK " : "FAILED ") + version + Environment.NewLine + webRoot);
                    return ok ? 0 : 1;
                }
                RunWindow();
                return 0;
            }
            catch (Exception error)
            {
                try
                {
                    if (dataRoot != null)
                    {
                        Directory.CreateDirectory(dataRoot);
                        File.AppendAllText(Path.Combine(dataRoot, "launcher.log"), DateTime.Now + " " + error + Environment.NewLine);
                    }
                }
                catch { }
                if (!selfTest)
                {
                    MessageBox.Show("云笺启动失败：\n" + error.Message, "云笺", MessageBoxButtons.OK, MessageBoxIcon.Error);
                }
                return 1;
            }
        }
    }

    private static void RunWindow()
    {
        Form form = new Form();
        form.Text = "云笺 · 古风歌词播放器";
        form.StartPosition = FormStartPosition.CenterScreen;
        form.ClientSize = new Size(1180, 860);
        form.MinimumSize = new Size(760, 560);
        form.BackColor = Color.FromArgb(27, 23, 23);
        form.Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);

        WebView2 web = new WebView2();
        web.Dock = DockStyle.Fill;
        web.DefaultBackgroundColor = Color.FromArgb(27, 23, 23);
        form.Controls.Add(web);

        form.Shown += async (sender, eventArgs) =>
        {
            try
            {
                string userData = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "YunjianPlayer", "webview2");
                try
                {
                    Directory.CreateDirectory(userData);
                }
                catch
                {
                    userData = Path.Combine(dataRoot, "webview2");
                    Directory.CreateDirectory(userData);
                }
                web.CreationProperties = new CoreWebView2CreationProperties { UserDataFolder = userData };
                await web.EnsureCoreWebView2Async();
                CoreWebView2 core = web.CoreWebView2;
                core.Settings.AreDevToolsEnabled = false;
                core.Settings.AreDefaultContextMenusEnabled = false;
                core.Settings.IsStatusBarEnabled = false;
                core.Settings.IsZoomControlEnabled = false;
                core.Settings.IsSwipeNavigationEnabled = false;
                core.SetVirtualHostNameToFolderMapping(WebHost, webRoot, CoreWebView2HostResourceAccessKind.Allow);
                core.NewWindowRequested += delegate (object webSender, CoreWebView2NewWindowRequestedEventArgs args)
                {
                    args.Handled = true;
                    OpenExternal(args.Uri);
                };
                core.NavigationStarting += delegate (object webSender, CoreWebView2NavigationStartingEventArgs args)
                {
                    if (args.Uri != null && !args.Uri.StartsWith("https://" + WebHost + "/", StringComparison.OrdinalIgnoreCase))
                    {
                        args.Cancel = true;
                        OpenExternal(args.Uri);
                    }
                };
                web.Source = new Uri("https://" + WebHost + "/index.html");
            }
            catch (Exception error)
            {
                try
                {
                    File.AppendAllText(Path.Combine(dataRoot, "launcher.log"), DateTime.Now + " WebView2 init: " + error + Environment.NewLine);
                }
                catch { }
                MessageBox.Show("WebView2 初始化失败：\n" + error.Message
                    + "\n\n请确认已安装 Microsoft Edge WebView2 Runtime。", "云笺", MessageBoxButtons.OK, MessageBoxIcon.Error);
                form.Close();
            }
        };

        Application.Run(form);
    }

    private static void OpenExternal(string uri)
    {
        if (String.IsNullOrEmpty(uri)) return;
        try { Process.Start(new ProcessStartInfo(uri) { UseShellExecute = true }); } catch { }
    }

    private static string SelectDataRoot(string[] args)
    {
        string custom = ArgumentValue(args, "--data-dir");
        string[] candidates = new string[]
        {
            custom,
            Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "YunjianData"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "YunjianPlayer"),
            Path.Combine(Path.GetTempPath(), "YunjianPlayer"),
        };
        Exception last = null;
        foreach (string candidate in candidates)
        {
            if (String.IsNullOrEmpty(candidate)) continue;
            try
            {
                string path = Path.GetFullPath(candidate);
                Directory.CreateDirectory(path);
                string probe = Path.Combine(path, ".write-probe-" + Guid.NewGuid().ToString("N"));
                File.WriteAllText(probe, "ok");
                File.Delete(probe);
                return path;
            }
            catch (Exception error) { last = error; }
        }
        throw new UnauthorizedAccessException("没有可写的数据目录。" + (last == null ? "" : " " + last.Message));
    }

    private static string ArgumentValue(string[] args, string name)
    {
        if (args == null) return null;
        for (int index = 0; index < args.Length - 1; index++)
        {
            if (String.Equals(args[index], name, StringComparison.OrdinalIgnoreCase)) return args[index + 1];
        }
        return null;
    }

    private static void ExtractWeb()
    {
        if (Directory.Exists(webRoot)) Directory.Delete(webRoot, true);
        Directory.CreateDirectory(webRoot);
        Assembly assembly = Assembly.GetExecutingAssembly();
        using (Stream stream = assembly.GetManifestResourceStream(ResourceName))
        {
            if (stream == null) throw new InvalidOperationException("内置网页资源缺失");
            using (ZipArchive archive = new ZipArchive(stream, ZipArchiveMode.Read))
            {
                foreach (ZipArchiveEntry entry in archive.Entries)
                {
                    if (String.IsNullOrEmpty(entry.Name)) continue;
                    string target = Path.GetFullPath(Path.Combine(webRoot, entry.FullName.Replace('/', Path.DirectorySeparatorChar)));
                    string prefix = Path.GetFullPath(webRoot) + Path.DirectorySeparatorChar;
                    if (!target.StartsWith(prefix, StringComparison.OrdinalIgnoreCase)) continue;
                    Directory.CreateDirectory(Path.GetDirectoryName(target));
                    using (Stream input = entry.Open())
                    using (FileStream output = File.Create(target))
                    {
                        input.CopyTo(output);
                    }
                }
            }
        }
        if (!File.Exists(Path.Combine(webRoot, "index.html"))) throw new InvalidOperationException("网页资源不完整");
    }
}
