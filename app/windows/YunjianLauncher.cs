using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Windows.Forms;

internal static class YunjianLauncher
{
    private const string WebVersion = "1.3.0";
    private const int PreferredPort = 17873;
    private const string ResourceName = "YunjianWeb.zip";
    private static string webRoot;
    private static TcpListener listener;
    private static int port;
    private static volatile bool running;
    private static string edgeProfile;
    private static bool selfTestMode;
    private static string dataRoot;

    [STAThread]
    private static int Main(string[] args)
    {
        selfTestMode = args != null && Array.IndexOf(args, "--self-test") >= 0;
        try
        {
            dataRoot = SelectDataRoot(args);
            Directory.CreateDirectory(dataRoot);
            if (selfTestMode) File.WriteAllText(Path.Combine(dataRoot, "self-test.log"), "START\r\n");
            webRoot = Path.Combine(dataRoot, "web-" + WebVersion);
            edgeProfile = Path.Combine(dataRoot, "edge-profile");
            ExtractWeb(dataRoot);
            try
            {
                StartServer();
            }
            catch (SocketException)
            {
                if (IsYunjianRunning())
                {
                    if (selfTestMode)
                    {
                        File.WriteAllText(Path.Combine(dataRoot, "self-test.log"), "OK existing " + PreferredPort);
                        return 0;
                    }
                    StartEdge("http://127.0.0.1:" + PreferredPort + "/");
                    return 0;
                }
                throw new InvalidOperationException("端口 " + PreferredPort + " 已被其他程序占用，请先退出占用该端口的程序。");
            }
            if (selfTestMode)
            {
                string body = Probe("http://127.0.0.1:" + port + "/index.html");
                bool ok = body.Contains("云笺");
                File.WriteAllText(Path.Combine(dataRoot, "self-test.log"), (ok ? "OK " : "FAILED ") + port + "\r\n" + body.Length);
                StopServer();
                return ok ? 0 : 1;
            }
            RunTray();
            return 0;
        }
        catch (Exception error)
        {
            if (selfTestMode)
            {
                try
                {
                    string logRoot = String.IsNullOrEmpty(dataRoot) ? AppDomain.CurrentDomain.BaseDirectory : dataRoot;
                    File.WriteAllText(Path.Combine(logRoot, "self-test.log"), "ERROR " + error);
                }
                catch { }
                StopServer();
                return 1;
            }
            try
            {
                Directory.CreateDirectory(dataRoot);
                File.AppendAllText(Path.Combine(dataRoot, "launcher.log"), DateTime.Now + " " + error + Environment.NewLine);
            }
            catch { }
            MessageBox.Show("云笺启动失败：" + error.Message, "云笺", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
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

    private static string SelectDataRoot(string[] args)
    {
        string custom = ArgumentValue(args, "--data-dir");
        if (!String.IsNullOrEmpty(custom)) return EnsureWritable(Path.GetFullPath(custom));
        string[] candidates = new string[]
        {
            Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "YunjianData"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "YunjianPlayer"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "YunjianPlayer"),
            Path.Combine(Path.GetTempPath(), "YunjianPlayer"),
        };
        Exception last = null;
        foreach (string candidate in candidates)
        {
            if (String.IsNullOrEmpty(candidate)) continue;
            try { return EnsureWritable(Path.GetFullPath(candidate)); }
            catch (Exception error) { last = error; }
        }
        throw new UnauthorizedAccessException(
            "没有可写的数据目录。已尝试 LocalAppData、AppData、程序目录和临时目录。" + (last == null ? "" : " 最后一次错误：" + last.Message));
    }

    private static string EnsureWritable(string path)
    {
        Directory.CreateDirectory(path);
        string probe = Path.Combine(path, ".write-probe-" + Guid.NewGuid().ToString("N"));
        File.WriteAllText(probe, "ok");
        File.Delete(probe);
        return path;
    }

    private static void ExtractWeb(string dataRoot)
    {
        Assembly assembly = Assembly.GetExecutingAssembly();
        using (Stream stream = assembly.GetManifestResourceStream(ResourceName))
        {
            if (stream == null) throw new InvalidOperationException("内置网页资源缺失");
            if (Directory.Exists(webRoot)) Directory.Delete(webRoot, true);
            Directory.CreateDirectory(webRoot);
            using (ZipArchive archive = new ZipArchive(stream, ZipArchiveMode.Read))
            {
                foreach (ZipArchiveEntry entry in archive.Entries)
                {
                    if (String.IsNullOrEmpty(entry.Name)) continue;
                    string relative = entry.FullName.Replace('/', Path.DirectorySeparatorChar);
                    string target = Path.GetFullPath(Path.Combine(webRoot, relative));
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
    }

    private static void Log(string message)
    {
        try
        {
            if (String.IsNullOrEmpty(dataRoot)) return;
            File.AppendAllText(Path.Combine(dataRoot, "launcher.log"), DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + " " + message + Environment.NewLine);
        }
        catch { }
    }

    private static void StartServer()
    {
        listener = new TcpListener(IPAddress.Loopback, PreferredPort);
        listener.Server.SetSocketOption(SocketOptionLevel.Socket, SocketOptionName.ReuseAddress, true);
        listener.Start();
        port = ((IPEndPoint)listener.LocalEndpoint).Port;
        running = true;
        Thread thread = new Thread(AcceptLoop);
        thread.IsBackground = true;
        thread.Start();
    }

    private static bool IsYunjianRunning()
    {
        try
        {
            using (TcpClient client = new TcpClient())
            {
                client.SendTimeout = 2000;
                client.ReceiveTimeout = 2000;
                client.Connect(IPAddress.Loopback, PreferredPort);
                using (NetworkStream stream = client.GetStream())
                {
                    string request = "GET /__yunjian_health HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n";
                    byte[] bytes = Encoding.ASCII.GetBytes(request);
                    stream.Write(bytes, 0, bytes.Length);
                    using (StreamReader reader = new StreamReader(stream, Encoding.UTF8))
                    {
                        string body = reader.ReadToEnd();
                        return body.IndexOf("yunjian-player", StringComparison.OrdinalIgnoreCase) >= 0;
                    }
                }
            }
        }
        catch
        {
            return false;
        }
    }

    private static void StopServer()
    {
        running = false;
        try { if (listener != null) listener.Stop(); } catch { }
    }

    private static void AcceptLoop()
    {
        while (running)
        {
            TcpClient client = null;
            try
            {
                client = listener.AcceptTcpClient();
                TcpClient captured = client;
                ThreadPool.QueueUserWorkItem(delegate { HandleClient(captured); });
            }
            catch
            {
                if (client != null) client.Close();
            }
        }
    }

    private static void HandleClient(TcpClient client)
    {
        try
        {
            using (client)
            using (NetworkStream stream = client.GetStream())
            {
                string request = ReadHeaders(stream);
                string path = ParsePath(request);
                if (path == null)
                {
                    WriteText(stream, 400, "text/plain; charset=utf-8", "Bad request");
                    return;
                }
                if (path == "/") path = "/index.html";
                if (path == "/__yunjian_health")
                {
                    WriteText(stream, 200, "text/plain; charset=utf-8", "yunjian-player");
                    return;
                }
                string relative = path.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
                string full = Path.GetFullPath(Path.Combine(webRoot, relative));
                string prefix = Path.GetFullPath(webRoot) + Path.DirectorySeparatorChar;
                if (!full.StartsWith(prefix, StringComparison.OrdinalIgnoreCase) || !File.Exists(full))
                {
                    WriteText(stream, 404, "text/plain; charset=utf-8", "Not found");
                    return;
                }
                byte[] bytes = File.ReadAllBytes(full);
                string head = "HTTP/1.1 200 OK\r\nContent-Type: " + Mime(full) + "\r\nContent-Length: " + bytes.Length
                    + "\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n";
                byte[] header = Encoding.ASCII.GetBytes(head);
                stream.Write(header, 0, header.Length);
                stream.Write(bytes, 0, bytes.Length);
            }
        }
        catch
        {
            try { client.Close(); } catch { }
        }
    }

    private static string ReadHeaders(NetworkStream stream)
    {
        List<byte> bytes = new List<byte>();
        byte[] one = new byte[1];
        while (bytes.Count < 16384)
        {
            int read = stream.Read(one, 0, 1);
            if (read <= 0) break;
            bytes.Add(one[0]);
            int count = bytes.Count;
            if (count >= 4 && bytes[count - 4] == 13 && bytes[count - 3] == 10 && bytes[count - 2] == 13 && bytes[count - 1] == 10) break;
        }
        return Encoding.ASCII.GetString(bytes.ToArray());
    }

    private static string ParsePath(string request)
    {
        if (String.IsNullOrEmpty(request)) return null;
        string[] lines = request.Split(new string[] { "\r\n" }, StringSplitOptions.None);
        if (lines.Length == 0) return null;
        string[] parts = lines[0].Split(' ');
        if (parts.Length < 2) return null;
        if (parts[0] != "GET" && parts[0] != "HEAD") return null;
        string path = parts[1];
        int query = path.IndexOf('?');
        if (query >= 0) path = path.Substring(0, query);
        try { path = Uri.UnescapeDataString(path); } catch { }
        return path.StartsWith("/") ? path : "/" + path;
    }

    private static void WriteText(NetworkStream stream, int status, string type, string text)
    {
        byte[] body = Encoding.UTF8.GetBytes(text);
        string reason = status == 200 ? "OK" : status == 404 ? "Not Found" : status == 400 ? "Bad Request" : "Error";
        string head = "HTTP/1.1 " + status + " " + reason
            + "\r\nContent-Type: " + type + "\r\nContent-Length: " + body.Length + "\r\nConnection: close\r\n\r\n";
        byte[] header = Encoding.ASCII.GetBytes(head);
        stream.Write(header, 0, header.Length);
        stream.Write(body, 0, body.Length);
    }

    private static string Mime(string path)
    {
        string ext = Path.GetExtension(path).ToLowerInvariant();
        switch (ext)
        {
            case ".html": return "text/html; charset=utf-8";
            case ".js": return "application/javascript; charset=utf-8";
            case ".css": return "text/css; charset=utf-8";
            case ".json": return "application/json; charset=utf-8";
            case ".webmanifest": return "application/manifest+json; charset=utf-8";
            case ".svg": return "image/svg+xml";
            case ".png": return "image/png";
            case ".ico": return "image/x-icon";
            case ".woff": return "font/woff";
            case ".woff2": return "font/woff2";
            case ".ttf": return "font/ttf";
            case ".otf": return "font/otf";
            default: return "application/octet-stream";
        }
    }

    private static string Probe(string url)
    {
        try
        {
            HttpWebRequest request = (HttpWebRequest)WebRequest.Create(url);
            request.Proxy = null;
            request.Timeout = 5000;
            request.ReadWriteTimeout = 5000;
            using (WebResponse response = request.GetResponse())
            using (Stream stream = response.GetResponseStream())
            using (StreamReader reader = new StreamReader(stream, Encoding.UTF8))
            {
                return reader.ReadToEnd();
            }
        }
        catch (Exception error)
        {
            if (selfTestMode)
            {
                try { File.AppendAllText(Path.Combine(dataRoot, "self-test.log"), "\r\nPROBE " + error); } catch { }
            }
            return "";
        }
    }

    private static void RunTray()
    {
        string url = "http://127.0.0.1:" + PreferredPort + "/";
        Log("serving " + url + " from " + dataRoot);
        StartEdge(url);
        ContextMenu menu = new ContextMenu();
        menu.MenuItems.Add("打开播放器", delegate { StartEdge(url); });
        menu.MenuItems.Add("退出", delegate { StopServer(); Application.Exit(); });
        NotifyIcon icon = new NotifyIcon();
        icon.Text = "云笺 · 古风歌词播放器";
        icon.Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath) ?? SystemIcons.Application;
        icon.ContextMenu = menu;
        icon.Visible = true;
        icon.DoubleClick += delegate { StartEdge(url); };
        Application.ApplicationExit += delegate { icon.Visible = false; StopServer(); };
        Application.Run();
    }

    private static void StartEdge(string url)
    {
        string edge = FindEdge();
        Log("open url=" + url + " edge=" + (edge == null ? "<not found>" : edge) + " profile=" + edgeProfile);
        if (edge == null)
        {
            MessageBox.Show("没有找到 Microsoft Edge。请手动在浏览器打开：" + url, "云笺", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return;
        }
        if (LaunchEdge(edge, url, true)) return;
        Log("first Edge launch failed; retrying without a custom profile");
        if (LaunchEdge(edge, url, false)) return;
        MessageBox.Show("Edge 启动失败。请手动在浏览器打开：" + url, "云笺", MessageBoxButtons.OK, MessageBoxIcon.Warning);
    }

    private static bool LaunchEdge(string edge, string url, bool withProfile)
    {
        ProcessStartInfo info = new ProcessStartInfo();
        info.FileName = edge;
        info.UseShellExecute = false;
        info.Arguments = "--app=" + url
            + " --window-size=1180,860"
            + (withProfile ? " --user-data-dir=\"" + edgeProfile + "\"" : "")
            + " --no-first-run --no-default-browser-check";
        try
        {
            Process process = Process.Start(info);
            Log("Edge process=" + (process == null ? "<null>" : process.Id.ToString()));
            return true;
        }
        catch (Exception error)
        {
            Log("Edge launch error: " + error);
            return false;
        }
    }

    private static string FindEdge()
    {
        string[] roots = new string[]
        {
            Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),
            Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        };
        foreach (string root in roots)
        {
            if (String.IsNullOrEmpty(root)) continue;
            string path = Path.Combine(root, "Microsoft", "Edge", "Application", "msedge.exe");
            if (File.Exists(path)) return path;
        }
        string pathVariable = Environment.GetEnvironmentVariable("PATH");
        if (!String.IsNullOrEmpty(pathVariable))
        {
            foreach (string folder in pathVariable.Split(';'))
            {
                try
                {
                    if (String.IsNullOrEmpty(folder)) continue;
                    string path = Path.Combine(folder.Trim(), "msedge.exe");
                    if (File.Exists(path)) return path;
                }
                catch { }
            }
        }
        return null;
    }
}
