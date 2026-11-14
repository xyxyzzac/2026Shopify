param([long]$Hwnd, [string]$OutPrefix)
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Windows.Forms
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class WinF {
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
  [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr hWnd);
}
"@
$h = [IntPtr]$Hwnd
[void][WinF]::ShowWindow($h, 9)
[void][WinF]::BringWindowToTop($h)
[void][WinF]::SetForegroundWindow($h)
Start-Sleep -Milliseconds 1800
$el = [System.Windows.Automation.AutomationElement]::FromHandle($h)
$all = $el.FindAll([System.Windows.Automation.TreeScope]::Descendants, [System.Windows.Automation.Condition]::TrueCondition)
$lines = New-Object System.Collections.ArrayList
foreach ($e in $all) {
  try {
    $n = $e.Current.Name
    if ($n -and $n.Length -lt 300) {
      $ct = $e.Current.ControlType.ProgrammaticName -replace "ControlType.",""
      $r = $e.Current.BoundingRectangle
      [void]$lines.Add([pscustomobject]@{ Type=$ct; Name=$n; X=[int]$r.X; Y=[int]$r.Y; W=[int]$r.Width; H=[int]$r.Height })
    }
  } catch {}
}
$lines | ConvertTo-Json -Compress | Set-Content -Encoding UTF8 ($OutPrefix + "-uia.json")
Write-Output ("ELEMENTS " + $lines.Count)
$kw = 'tiktok|pixel|value|send|event|data|分享|数据|事件|价值|发送|优化|服务器|web|关联|ID|共享|设置'
$lines | Where-Object { $_.Name -match $kw } | Select-Object -First 80 | ForEach-Object { "{0} | {1} @({2},{3})" -f $_.Type, $_.Name, $_.X, $_.Y }
$b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$bmp = New-Object System.Drawing.Bitmap($b.Width, $b.Height)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($b.X, $b.Y, 0, 0, $bmp.Size)
$bmp.Save(($OutPrefix + "-shot.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Output ("SHOT " + $OutPrefix + "-shot.png")
