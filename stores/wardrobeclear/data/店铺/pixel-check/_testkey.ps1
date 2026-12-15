Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class Wv {
  public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumWindowsProc cb, IntPtr l);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int n);
  [DllImport("user32.dll")] public static extern void SwitchToThisWindow(IntPtr h, bool f);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
}
"@
function FgT { $sb = New-Object System.Text.StringBuilder 512; [void][Wv]::GetWindowText([Wv]::GetForegroundWindow(), $sb, 512); return $sb.ToString() }
function Shot([string]$n) {
  $b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
  $bmp = New-Object System.Drawing.Bitmap($b.Width,$b.Height)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.CopyFromScreen($b.X,$b.Y,0,0,$bmp.Size)
  $bmp.Save((Join-Path $PSScriptRoot $n),[System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}
$dsh=[IntPtr]::Zero; $chrome=[IntPtr]::Zero
$cb=[Wv+EnumWindowsProc]{
  param($h,$l)
  $sb=New-Object System.Text.StringBuilder 512
  [void][Wv]::GetWindowText($h,$sb,512)
  $t=$sb.ToString()
  if ($t -match 'DeepSeek Harness') { $script:dsh=$h }
  if ($t -match 'wardrobeclear.*Google Chrome') { $script:chrome=$h }
  return $true
}
[void][Wv]::EnumWindows($cb,[IntPtr]::Zero)
Write-Output ("DSH=" + $dsh.ToInt64() + " CHROME=" + $chrome.ToInt64())
if ($dsh -ne [IntPtr]::Zero) { [Wv]::ShowWindow($dsh,6) | Out-Null }
Start-Sleep -Milliseconds 500
[Wv]::ShowWindow($chrome,9) | Out-Null
[Wv]::SwitchToThisWindow($chrome,$true)
Start-Sleep -Milliseconds 400
Write-Output ("FG_A=" + (FgT))
Shot "30-A-focused.png"
[System.Windows.Forms.SendKeys]::SendWait("^l")
Start-Sleep -Milliseconds 500
Write-Output ("FG_B=" + (FgT))
Shot "30-B-ctrlL.png"
