param([long]$Hwnd)
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
$el = [System.Windows.Automation.AutomationElement]::FromHandle([IntPtr]$Hwnd)
Write-Output ("ROOT: " + $el.Current.Name + " / " + $el.Current.ControlType.ProgrammaticName)
$all = $el.FindAll([System.Windows.Automation.TreeScope]::Descendants, [System.Windows.Automation.Condition]::TrueCondition)
Write-Output ("COUNT " + $all.Count)
$i = 0
foreach ($e in $all) {
  if ($i -ge 60) { break }
  try {
    $n = $e.Current.Name
    if ($n) { Write-Output (($e.Current.ControlType.ProgrammaticName -replace "ControlType.","") + " | " + $n); $i++ }
  } catch {}
}
