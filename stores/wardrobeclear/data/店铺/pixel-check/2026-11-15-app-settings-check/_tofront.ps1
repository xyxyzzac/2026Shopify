Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class WinH {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
}
"@
function FgInfo { $f=[WinH]::GetForegroundWindow(); $sb=New-Object System.Text.StringBuilder 512; [void][WinH]::GetWindowText($f,$sb,512); $p=0; [void][WinH]::GetWindowThreadProcessId($f,[ref]$p); return @{ Title=$sb.ToString(); Pid=$p } }
$found = $false
for ($i=1; $i -le 8; $i++) {
  $before = FgInfo
  [System.Windows.Forms.SendKeys]::SendWait("%{TAB}")
  Start-Sleep -Milliseconds 700
  $after = FgInfo
  Write-Output ("TRY $i : " + $after.Pid + " | " + $after.Title)
  if ($after.Title -match 'Chrome') { $found = $true; break }
}
Write-Output ("FOUND=" + $found)
$b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$bmp = New-Object System.Drawing.Bitmap($b.Width, $b.Height)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($b.X, $b.Y, 0, 0, $bmp.Size)
$out = Join-Path $PSScriptRoot "02-foreground.png"
$bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Output ("SAVED " + $out + " " + $b.Width + "x" + $b.Height)
