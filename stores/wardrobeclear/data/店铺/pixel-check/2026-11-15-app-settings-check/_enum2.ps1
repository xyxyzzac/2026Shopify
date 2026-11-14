Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class WinJ {
  public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumWindowsProc cb, IntPtr l);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern int GetSystemMetrics(int n);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
}
"@
Write-Output ("SM_CXSCREEN=" + [WinJ]::GetSystemMetrics(0) + " SM_CYSCREEN=" + [WinJ]::GetSystemMetrics(1))
$out = New-Object System.Collections.ArrayList
$cb = [WinJ+EnumWindowsProc]{
  param($h,$l)
  $sb = New-Object System.Text.StringBuilder 512
  [void][WinJ]::GetWindowText($h,$sb,512)
  $t = $sb.ToString()
  $p = 0; [void][WinJ]::GetWindowThreadProcessId($h,[ref]$p)
  if ($t.Length -gt 0 -and $p -eq 17112) { [void]$out.Add([pscustomobject]@{HWND=$h.ToInt64(); Visible=[WinJ]::IsWindowVisible($h); Title=$t}) }
  return $true
}
[void][WinJ]::EnumWindows($cb, [IntPtr]::Zero)
$out | Format-Table -AutoSize -Wrap | Out-String -Width 250
Write-Output ("FOREGROUND=" + ([WinJ]::GetForegroundWindow()).ToInt64())
$b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$bmp = New-Object System.Drawing.Bitmap($b.Width, $b.Height)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($b.X, $b.Y, 0, 0, $bmp.Size)
$bmp.Save((Join-Path $PSScriptRoot "04-current.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Output ("SCREENBOUNDS " + $b.Width + "x" + $b.Height)
