Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class WinEnum2 {
  public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr hWnd);
}
"@
$out = New-Object System.Collections.ArrayList
$cb = [WinEnum2+EnumWindowsProc]{
  param($h, $l)
  $sb = New-Object System.Text.StringBuilder 512
  [void][WinEnum2]::GetWindowText($h, $sb, 512)
  $title = $sb.ToString()
  $p = 0
  [void][WinEnum2]::GetWindowThreadProcessId($h, [ref]$p)
  if ($title.Length -gt 0) {
    [void]$out.Add([pscustomobject]@{ HWND=$h.ToInt64(); PID=$p; Visible=[WinEnum2]::IsWindowVisible($h); Min=[WinEnum2]::IsIconic($h); Title=$title })
  }
  return $true
}
[void][WinEnum2]::EnumWindows($cb, [IntPtr]::Zero)
$out | Sort-Object PID | Format-Table -AutoSize -Wrap | Out-String -Width 300
