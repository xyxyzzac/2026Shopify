param([long]$Hwnd)
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class WinM {
  [DllImport("user32.dll")] public static extern void SwitchToThisWindow(IntPtr h, bool f);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int n);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
}
"@
[WinM]::ShowWindow([IntPtr]$Hwnd, 9) | Out-Null
[WinM]::SwitchToThisWindow([IntPtr]$Hwnd, $true)
Start-Sleep -Milliseconds 900
$sb = New-Object System.Text.StringBuilder 512
[void][WinM]::GetWindowText([WinM]::GetForegroundWindow(), $sb, 512)
Write-Output ("FG_BEFORE_KEYS: " + $sb.ToString())
[System.Windows.Forms.SendKeys]::SendWait("^l")
Start-Sleep -Milliseconds 900
$b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$bmp = New-Object System.Drawing.Bitmap($b.Width, $b.Height)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($b.X, $b.Y, 0, 0, $bmp.Size)
$bmp.Save((Join-Path $PSScriptRoot "13-ctrlL-test.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Output "SAVED"
