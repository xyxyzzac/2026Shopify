param([long]$Hwnd, [string]$Url, [string]$OutName)
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class WinL {
  [DllImport("user32.dll")] public static extern void SwitchToThisWindow(IntPtr h, bool f);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int n);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
}
"@
function FgT { $sb = New-Object System.Text.StringBuilder 512; [void][WinL]::GetWindowText([WinL]::GetForegroundWindow(), $sb, 512); return $sb.ToString() }
$h = [IntPtr]$Hwnd
[WinL]::ShowWindow($h, 9) | Out-Null
[WinL]::SwitchToThisWindow($h, $true)
Start-Sleep -Milliseconds 600
[System.Windows.Forms.SendKeys]::SendWait("^n")
Start-Sleep -Seconds 2
Set-Clipboard -Value $Url
Start-Sleep -Milliseconds 300
[System.Windows.Forms.SendKeys]::SendWait("^l")
Start-Sleep -Milliseconds 400
[System.Windows.Forms.SendKeys]::SendWait("^v")
Start-Sleep -Milliseconds 500
[System.Windows.Forms.SendKeys]::SendWait("{ENTER}")
Start-Sleep -Seconds 10
Write-Output ("FG: " + (FgT))
$b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$bmp = New-Object System.Drawing.Bitmap($b.Width, $b.Height)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($b.X, $b.Y, 0, 0, $bmp.Size)
$out = Join-Path $PSScriptRoot $OutName
$bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Output ("SAVED " + $out)
