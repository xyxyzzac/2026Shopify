param([long]$Hwnd, [string]$Url, [string]$OutName)
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class WinP {
  public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumWindowsProc cb, IntPtr l);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int n);
  [DllImport("user32.dll")] public static extern void SwitchToThisWindow(IntPtr h, bool f);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
}
"@
function FgT { $sb = New-Object System.Text.StringBuilder 512; [void][WinP]::GetWindowText([WinP]::GetForegroundWindow(), $sb, 512); return $sb.ToString() }
# find DSH window (title contains DeepSeek Harness)
$dsh = [IntPtr]::Zero
$cb = [WinP+EnumWindowsProc]{
  param($h,$l)
  $sb = New-Object System.Text.StringBuilder 512
  [void][WinP]::GetWindowText($h,$sb,512)
  if ($sb.ToString() -match 'DeepSeek Harness') { $script:dsh = $h }
  return $true
}
[void][WinP]::EnumWindows($cb, [IntPtr]::Zero)
Write-Output ("DSH_HWND=" + $dsh.ToInt64())
if ($dsh -ne [IntPtr]::Zero) { [WinP]::ShowWindow($dsh, 6) | Out-Null }  # minimize
Start-Sleep -Milliseconds 800
[WinP]::ShowWindow([IntPtr]$Hwnd, 9) | Out-Null
[WinP]::SwitchToThisWindow([IntPtr]$Hwnd, $true)
Start-Sleep -Milliseconds 900
Write-Output ("FG_AFTER: " + (FgT))
Set-Clipboard -Value $Url
Start-Sleep -Milliseconds 250
[System.Windows.Forms.SendKeys]::SendWait("^l")
Start-Sleep -Milliseconds 500
[System.Windows.Forms.SendKeys]::SendWait("^v")
Start-Sleep -Milliseconds 500
[System.Windows.Forms.SendKeys]::SendWait("{ENTER}")
Start-Sleep -Seconds 10
Write-Output ("FG_NAV: " + (FgT))
$b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$bmp = New-Object System.Drawing.Bitmap($b.Width, $b.Height)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($b.X, $b.Y, 0, 0, $bmp.Size)
$bmp.Save((Join-Path $PSScriptRoot $OutName), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Output ("SAVED " + $OutName)
