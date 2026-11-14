param([string]$Url)
Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class W2 {
  public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumWindowsProc cb, IntPtr l);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
}
"@
$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
Start-Process -FilePath $chrome -ArgumentList @("--new-window", $Url)
Start-Sleep -Seconds 11
$list = New-Object System.Collections.ArrayList
$cb = [W2+EnumWindowsProc]{
  param($h,$l)
  $sb = New-Object System.Text.StringBuilder 512
  [void][W2]::GetWindowText($h,$sb,512)
  $t = $sb.ToString()
  if ($t -match 'Chrome') {
    $p = 0; [void][W2]::GetWindowThreadProcessId($h,[ref]$p)
    [void]$list.Add([pscustomobject]@{ HWND=$h.ToInt64(); PID=$p; Visible=[W2]::IsWindowVisible($h); Title=$t })
  }
  return $true
}
[void][W2]::EnumWindows($cb, [IntPtr]::Zero)
$list | Format-Table -AutoSize -Wrap | Out-String -Width 250
