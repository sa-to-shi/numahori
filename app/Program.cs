// 沼掘りクロニクルの窓。ゲーム本体は index.html で、ここは枠なしの窓に映すだけ。
using System;
using System.Drawing;
using System.IO;
using System.Net;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("沼掘りクロニクル")]
[assembly: AssemblyProduct("沼掘りクロニクル")]

static class Program
{
    public static readonly string Home = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Numahori");

    [STAThread]
    static void Main()
    {
        bool first;
        using (new Mutex(true, "Numahori-single", out first))
        {
            if (!first) return;                     // 二重に起動すると互いのセーブを上書きする
            // 部品のDLLは exe に埋め込んである
            AppDomain.CurrentDomain.AssemblyResolve += delegate(object s, ResolveEventArgs e)
            {
                byte[] dll = Read(new AssemblyName(e.Name).Name + ".dll");
                return dll == null ? null : Assembly.Load(dll);
            };
            Application.EnableVisualStyles();
            Run();
        }
    }

    // WebView2 の型に触れるのは AssemblyResolve を登録した後にする
    [MethodImpl(MethodImplOptions.NoInlining)]
    static void Run() { Application.Run(new Window()); }

    public static byte[] Read(string name)
    {
        using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
        {
            if (s == null) return null;
            byte[] b = new byte[s.Length];
            for (int n = 0; n < b.Length; ) n += s.Read(b, n, b.Length - n);
            return b;
        }
    }

    public static void Extract(string name, string path)
    {
        byte[] b = Read(name);
        Directory.CreateDirectory(Path.GetDirectoryName(path));
        if (!File.Exists(path) || Convert.ToBase64String(File.ReadAllBytes(path)) != Convert.ToBase64String(b))
            File.WriteAllBytes(path, b);
    }
}

// GitHub に新しい版があれば、この exe を置き換える。動いている exe は消せないが、名前は変えられる
static class Updater
{
    const string Releases = "https://github.com/sa-to-shi/numahori/releases/";

    // 置き換えたらその版の番号、最新なら null を返す
    public static string Run()
    {
        string exe = Application.ExecutablePath, fresh = exe + ".new", old = exe + ".old";
        File.Delete(old);
        ServicePointManager.SecurityProtocol |= SecurityProtocolType.Tls12;
        using (WebClient c = new WebClient())
        {
            string[] v = c.DownloadString(Releases + "latest/download/version.txt").Trim().Split(' ');   // 「番号 exeのSHA256」
            Version next = new Version(v[0]);
            if (next <= Assembly.GetExecutingAssembly().GetName().Version) return null;
            c.DownloadFile(Releases + "download/v" + next + "/numahori.exe", fresh);
            using (SHA256 sha = SHA256.Create())
                if (!BitConverter.ToString(sha.ComputeHash(File.ReadAllBytes(fresh))).Replace("-", "").Equals(v[1], StringComparison.OrdinalIgnoreCase))
                {
                    File.Delete(fresh);
                    throw new InvalidDataException();
                }
            File.Move(exe, old);
            try { File.Move(fresh, exe); }
            catch (Exception) { File.Move(old, exe); throw; }
            return next.ToString();
        }
    }
}

class Window : Form
{
    const string Origin = "https://numahori.example/";
    // ページの寸法。Wide の幅を倍率1とし、窓の幅に合わせて全体が拡大縮小する
    const int Wide = 560, Strip = 144, Tall = 800, Low = 480;
    struct Box { public int L, T, R, B; }
    [DllImport("user32.dll")] static extern bool ReleaseCapture();
    [DllImport("user32.dll")] static extern IntPtr SendMessage(IntPtr h, int msg, IntPtr w, IntPtr l);

    readonly WebView2 web = new WebView2();
    readonly string place = Path.Combine(Program.Home, "window.txt");
    readonly float scale;   // shortcut: 起動時の画面の拡大率に合わせる。拡大率の違う画面へ移すとぼやけるなら PerMonitorV2 に上げる
    bool saved;
    bool open;              // パネルを開いているか。閉じている間は帯の縦横比を保つ
    int tall;               // 開いた時の高さ。手で変えたら覚える
    int push;               // 画面の上端に当たって、開いた時に下へずれた量

    public Window()
    {
        using (Graphics g = CreateGraphics()) scale = g.DpiX / 96f;
        Text = "沼掘りクロニクル";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        FormBorderStyle = FormBorderStyle.None;
        StartPosition = FormStartPosition.Manual;
        BackColor = Color.FromArgb(0x10, 0x26, 0x1f);
        web.Dock = DockStyle.Fill;
        web.DefaultBackgroundColor = BackColor;
        Controls.Add(web);

        // 初めは画面の右下、タスクバーのすぐ上。前回動かしていればその場所
        Rectangle area = Screen.PrimaryScreen.WorkingArea;
        Width = Px(Wide);
        tall = Px(Tall);
        int left = area.Right - Width - Px(12), bottom = area.Bottom;
        try
        {
            string[] v = File.ReadAllText(place).Split(',');
            int l = int.Parse(v[0]), b = int.Parse(v[1]);
            if (v.Length > 3) { Width = Range(int.Parse(v[2]), area); tall = int.Parse(v[3]); left = area.Right - Width - Px(12); }
            // 外した画面の上に取り残されないよう、帯が見える位置だけ採用する
            foreach (Screen s in Screen.AllScreens)
                if (s.Bounds.Contains(l + Width / 2, b - Bar(Width) / 2)) { left = l; bottom = b; }
        }
        catch (Exception) { }                       // 初回や壊れた記録は無視して初期位置に出す
        SetBounds(left, bottom - Bar(Width), Width, Bar(Width));
        Load += Start;
    }

    int Px(double css) { return (int)Math.Round(css * scale); }
    static int Bar(int w) { return (int)Math.Round(w * (double)Strip / Wide); }                      // 幅に見合う帯の高さ
    int Range(int w, Rectangle scr) { return Math.Max(Px(Wide * .6), Math.Min(w, Math.Min(Px(Wide * 2), Math.Min(scr.Width, scr.Height * Wide / Low)))); }
    static int High(int h, int w, Rectangle scr) { return Math.Min(Math.Max(h, w * Low / Wide), scr.Height); }

    async void Start(object sender, EventArgs e)
    {
        try
        {
            string page = Path.Combine(Program.Home, "web");
            Program.Extract("index.html", Path.Combine(page, "index.html"));
            Program.Extract("WebView2Loader.dll", Path.Combine(Program.Home, "WebView2Loader.dll"));
            CoreWebView2Environment.SetLoaderDllFolderPath(Program.Home);
            CoreWebView2Environment env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(Program.Home, "data"));
            await web.EnsureCoreWebView2Async(env);
            CoreWebView2 core = web.CoreWebView2;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.IsZoomControlEnabled = false;
            core.SetVirtualHostNameToFolderMapping("numahori.example", page, CoreWebView2HostResourceAccessKind.Deny);
            // ゲームの画面以外は開かない
            core.NavigationStarting += (s, a) => { if (!a.Uri.StartsWith(Origin)) a.Cancel = true; };
            core.NewWindowRequested += (s, a) => { a.Handled = true; };
            core.WebMessageReceived += (s, a) => 
            {
                if (!a.Source.StartsWith(Origin)) return;
                string m = a.TryGetWebMessageAsString();
                BeginInvoke((Action)delegate { Command(m); });   // 窓の移動や保存の画面で、受信処理を止めないため
            };
            // 作り直すたびに変わる番号を付け、WebView2 が前の版の画面を使い回さないようにする
            core.Navigate(Origin + "index.html?v=" + Assembly.GetExecutingAssembly().ManifestModule.ModuleVersionId);
            Watch();
        }
        catch (Exception x)
        {
            saved = true;
            MessageBox.Show("起動できませんでした。\nMicrosoft Edge WebView2 ランタイムが入っているか確かめてください。\n\n" + x.Message, Text);
            Close();
        }
    }

    // 起動した時と、その後は6時間ごとに新しい版を調べる。1度入れ替えたら、次に開くまで調べない
    async void Watch()
    {
        for (string next = null; next == null && !IsDisposed; )
        {
            await Task.Delay(10000);
            try { next = await Task.Run((Func<string>)Updater.Run); }
            catch (Exception) { }                   // つながらない時や書き込めない場所では、今の版のまま遊べる
            if (next != null && !IsDisposed) try { await web.CoreWebView2.ExecuteScriptAsync("updated('" + next + "')"); } catch (Exception) { }
            else await Task.Delay(TimeSpan.FromHours(6));
        }
    }

    void Command(string m)
    {
        if (m == "open" || m == "strip") { open = m == "open"; Arrange(Width); }
        else if (m.StartsWith("size:")) Grab(int.Parse(m.Substring(5)));
        else if (m.StartsWith("zoom:"))
        {
            int w = Range(Px(Wide * double.Parse(m.Substring(5), System.Globalization.CultureInfo.InvariantCulture)), Screen.FromControl(this).WorkingArea);
            tall = (int)((long)tall * w / Width);    // 縦も同じ割合で変える
            Arrange(w);
        }
        else if (m == "top1") TopMost = true;
        else if (m == "top0") TopMost = false;
        else if (m == "min") WindowState = FormWindowState.Minimized;
        else if (m == "quit") Close();
        else if (m.StartsWith("save:")) Export(m.Substring(5));
        else if (m == "drag") Grab(2);
    }

    // 窓の縁や見出しをつかんだことにして、移動と大きさの変更を Windows に任せる
    void Grab(int part)
    {
        if (part != 2 && (part < 10 || part > 17)) return;
        int top = Top;
        ReleaseCapture();
        SendMessage(Handle, 0xA1, (IntPtr)part, IntPtr.Zero);
        if (part != 2 || Top != top) push = 0;      // 手で動かした先を新しい基準にする
        if (part == 2) return;
        if (open) tall = Height;
    }

    protected override void WndProc(ref Message m)
    {
        if (m.Msg == 0x214)                         // WM_SIZING: つかんでいる間の大きさを、崩れない範囲に収める
        {
            Box r = (Box)Marshal.PtrToStructure(m.LParam, typeof(Box));
            Rectangle scr = Screen.FromControl(this).WorkingArea;
            int edge = (int)m.WParam, side = edge % 3, row = edge / 3;     // side 1左 2右、row 1上 2下
            int w = r.R - r.L, h = r.B - r.T;
            if (!open && side == 0) w = h * Wide / Strip;
            w = Range(w, scr);
            h = open ? High(h, w, scr) : Bar(w);
            if (side == 0) r.L = Math.Max(scr.Left, Math.Min(r.L, scr.Right - w));   // 縦だけ引いて幅が増えても画面から出さない
            if (side == 1) r.L = r.R - w; else r.R = r.L + w;
            if (row == 2) r.B = r.T + h; else r.T = r.B - h;               // 横だけの時は下端を動かさない
            if (row == 0 && r.T < scr.Top) { r.T = scr.Top; r.B = r.T + h; }
            Marshal.StructureToPtr(r, m.LParam, false);
            m.Result = (IntPtr)1;
            return;
        }
        base.WndProc(ref m);
    }

    void Export(string json)
    {
        using (SaveFileDialog d = new SaveFileDialog())
        {
            d.FileName = "沼掘りクロニクル-セーブ.json";
            d.Filter = "セーブデータ (*.json)|*.json";
            if (d.ShowDialog(this) != DialogResult.OK) return;
            try { File.WriteAllText(d.FileName, json); }
            catch (Exception x) { MessageBox.Show(this, "書き出せませんでした。別の場所を選んでください。\n\n" + x.Message, Text); }
        }
    }

    // 下の帯の位置は動かさず、上へ伸び縮みする
    void Arrange(int w)
    {
        if (WindowState != FormWindowState.Normal) return;
        Rectangle scr = Screen.FromControl(this).WorkingArea;
        int foot = Bottom - push, h = open ? High(tall, w, scr) : Bar(w), top = foot - h;
        if (open) top = Math.Max(scr.Top, top);
        push = top + h - foot;
        SetBounds(Math.Max(scr.Left, Math.Min(Left, scr.Right - w)), top, w, h);
    }

    protected override async void OnFormClosing(FormClosingEventArgs e)
    {
        base.OnFormClosing(e);
        if (WindowState == FormWindowState.Normal)
            try { File.WriteAllText(place, Left + "," + (Bottom - push) + "," + Width + "," + tall); } catch (IOException) { }
        // 閉じる前に一度保存する。Windowsの終了時は待たせない（5秒ごとの保存が残っている）
        if (saved || web.CoreWebView2 == null || e.CloseReason == CloseReason.WindowsShutDown) return;
        e.Cancel = true;
        saved = true;
        try { await web.CoreWebView2.ExecuteScriptAsync("save()"); } catch (Exception) { }
        Close();
    }
}
