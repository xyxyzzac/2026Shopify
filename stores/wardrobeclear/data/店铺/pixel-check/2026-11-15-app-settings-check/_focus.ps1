param([long]$Hwnd)
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Windows.Forms
Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class WinG {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int n);
  [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr h);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();
  [DllImport("user32.dll")] public static extern bool AttachThreadInput(uint idAttach, uint idAttachTo, bool fAttach);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
}
"@
function FgTitle { $f=[WinG]::GetForegroundWindow(); $sb=New-Object System.Text.StringBuilder 512; [void][WinG]::GetWindowText($f,$sb,512); return $sb.ToString() }
Write-Output ("BEFORE: " + (FgTitle))
$h = [IntPtr]$Hwnd
[void][WinG]::ShowWindow($h, 9)
[void][WinG]::BringWindowToTop($h)
$fg = [WinG]::GetForegroundWindow()
$pidFg = 0; [void][WinG]::GetWindowThreadProcessId($fg, [ref]$pidFg)
$pidMe = 0; [void][WinG]::GetWindowThreadProcessId([IntPtr]::Zero, [ref]$pidMe)
$tidMe = [WinG]::GetCurrentThreadId()
[void][WinG]::AttachThreadInput($tidMe, $pidFg, $true)
[void][WinG]::SetForegroundWindow($h)
[void][WinG]::AttachThreadInput($tidMe, $pidFg, $false)
Start-Sleep -Milliseconds 1200
Write-Output ("AFTER: " + (FgTitle))
$b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$bmp = New-Object System.Drawing.Bitmap($b.Width, $b.Height)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($b.X, $b.Y, 0, 0, $bmp.Size)
$bmp.Save("stores/wardrobeclear/data/店铺/pixel-check/2026-11-15-app-settings-check/02-foreground-check.png", [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Output ("SAVED " + $b.Width + "x" + $b.Height)
