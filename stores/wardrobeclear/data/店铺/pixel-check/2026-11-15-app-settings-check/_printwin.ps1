param([long]$Hwnd, [string]$OutName)
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class Wp {
  public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumWindowsProc cb, IntPtr l);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr hdc, uint flags);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint msg, IntPtr w, IntPtr l);
  public struct RECT { public int Left, Top, Right, Bottom; }
  public static IntPtr FindByTitle(string sub) {
    IntPtr found = IntPtr.Zero;
    EnumWindows(delegate(IntPtr h, IntPtr l) {
      StringBuilder sb = new StringBuilder(512);
      GetWindowText(h, sb, 512);
      if (sb.ToString().Contains(sub) && IsWindowVisible(h)) { found = h; return false; }
      return true;
    }, IntPtr.Zero);
    return found;
  }
  public static bool Capture(IntPtr h, string path) {
    RECT r; if (!GetWindowRect(h, out r)) return false;
    int w = r.Right - r.Left, hh = r.Bottom - r.Top;
    if (w <= 0 || hh <= 0) return false;
    using (Bitmap bmp = new Bitmap(w, hh))
    using (Graphics g = Graphics.FromImage(bmp)) {
      IntPtr hdc = g.GetHdc();
      bool ok = PrintWindow(h, hdc, 2);
      g.ReleaseHdc(hdc);
      if (ok) bmp.Save(path);
      return ok;
    }
  }
}
"@ -ReferencedAssemblies System.Drawing
$h = [IntPtr]$Hwnd
Write-Output ("TITLE: " + [Wp]::FindByTitle("wardrobeclear").ToInt64())
$before = Join-Path $PSScriptRoot ($OutName + "-before.png")
$ok1 = [Wp]::Capture($h, $before)
Write-Output ("CAPTURE_BEFORE=" + $ok1)
# PostMessage Ctrl+L: WM_KEYDOWN 0x0100, WM_KEYUP 0x0101, VK_CONTROL 0x11, VK_L 0x4C
[void][Wp]::PostMessage($h, 0x0100, [IntPtr]0x11, [IntPtr]0)
[void][Wp]::PostMessage($h, 0x0100, [IntPtr]0x4C, [IntPtr]0)
[void][Wp]::PostMessage($h, 0x0101, [IntPtr]0x4C, [IntPtr]0)
[void][Wp]::PostMessage($h, 0x0101, [IntPtr]0x11, [IntPtr]0)
Start-Sleep -Milliseconds 900
$after = Join-Path $PSScriptRoot ($OutName + "-after.png")
$ok2 = [Wp]::Capture($h, $after)
Write-Output ("CAPTURE_AFTER=" + $ok2)
Write-Output ("FILES: " + $before + " | " + $after)
