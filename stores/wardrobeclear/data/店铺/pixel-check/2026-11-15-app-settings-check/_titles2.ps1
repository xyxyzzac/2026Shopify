Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class Wu {
  public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumWindowsProc cb, IntPtr l);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
}
"@
$list = New-Object System.Collections.ArrayList
$cb = [Wu+EnumWindowsProc]{
  param($h,$l)
  $sb = New-Object System.Text.StringBuilder 512
  [void][Wu]::GetWindowText($h,$sb,512)
  $t = $sb.ToString()
  if ($t.Length -gt 0 -and [Wu]::IsWindowVisible($h)) { [void]$list.Add([pscustomobject]@{HWND=$h.ToInt64(); Title=$t}) }
  return $true
}
[void][Wu]::EnumWindows($cb, [IntPtr]::Zero)
$list | Where-Object { $_.Title -match 'Chrome|Shopify|Harness|订单|Order' } | Format-Table -AutoSize -Wrap | Out-String -Width 260
