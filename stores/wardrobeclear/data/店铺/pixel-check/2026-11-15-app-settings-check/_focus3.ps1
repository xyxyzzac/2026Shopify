param([long]$Hwnd)
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class WinN {
  [DllImport("user32.dll")] public static extern void SwitchToThisWindow(IntPtr h, bool f);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int n);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
}
"@
function FgT { $sb = New-Object System.Text.StringBuilder 512; [void][WinN]::GetWindowText([WinN]::GetForegroundWindow(), $sb, 512); return $sb.ToString() }
function Shot([string]$name) {
  $b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
  $bmp = New-Object System.Drawing.Bitmap($b.Width, $b.Height)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.CopyFromScreen($b.X, $b.Y, 0, 0, $bmp.Size)
  $bmp.Save((Join-Path $PSScriptRoot $name), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}
$el = [System.Windows.Automation.AutomationElement]::FromHandle([IntPtr]$Hwnd)
try { $el.SetFocus(); Write-Output "UIA_SETFOCUS_OK" } catch { Write-Output ("UIA_SETFOCUS_ERR " + $_.Exception.Message) }
Start-Sleep -Milliseconds 600
Write-Output ("FG1: " + (FgT))
[System.Windows.Forms.SendKeys]::SendWait("^l")
Start-Sleep -Milliseconds 700
Shot "14-m1-uiafocus.png"
Write-Output ("FG2: " + (FgT))
[WinN]::ShowWindow([IntPtr]$Hwnd, 9) | Out-Null
[WinN]::SwitchToThisWindow([IntPtr]$Hwnd, $true)
Start-Sleep -Milliseconds 300
[System.Windows.Forms.SendKeys]::SendWait("^l")
Start-Sleep -Milliseconds 700
Shot "15-m2-switch.png"
Write-Output ("FG3: " + (FgT))
