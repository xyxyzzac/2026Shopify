Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName Microsoft.VisualBasic
Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class WinI {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern void SwitchToThisWindow(IntPtr hWnd, bool fAltTab);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int n);
}
"@
function FgTitle { $f=[WinI]::GetForegroundWindow(); $sb=New-Object System.Text.StringBuilder 512; [void][WinI]::GetWindowText($f,$sb,512); return $sb.ToString() }
Write-Output ("START: " + (FgTitle))
try { [Microsoft.VisualBasic.Interaction]::AppActivate(17112) | Out-Null; Start-Sleep -Milliseconds 1200; Write-Output ("APPCATIVATE_PID: " + (FgTitle)) } catch { Write-Output ("APPCATIVATE_PID_ERR: " + $_.Exception.Message) }
[WinI]::ShowWindow([IntPtr]461528, 9) | Out-Null
[WinI]::SwitchToThisWindow([IntPtr]461528, $true)
Start-Sleep -Milliseconds 1200
Write-Output ("SWITCHTO: " + (FgTitle))
$b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$bmp = New-Object System.Drawing.Bitmap($b.Width, $b.Height)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($b.X, $b.Y, 0, 0, $bmp.Size)
$out = Join-Path $PSScriptRoot "03-foreground2.png"
$bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Output ("SAVED " + $out)
