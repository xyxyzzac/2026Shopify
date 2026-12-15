param(
  [Parameter(Mandatory = $true)][string]$Url,
  [int]$WaitMs = 4000,
  [string]$OutFile = 'tab-text.json'
)
$ErrorActionPreference = 'Stop'
$enc = [uri]::EscapeDataString($Url)
$t = Invoke-RestMethod -Method Put -Uri "http://127.0.0.1:9222/json/new?$enc" -TimeoutSec 20
$id = $t.id
Write-Output ("NEW_TAB " + $id + " " + $t.url)
Start-Sleep -Milliseconds $WaitMs

$ws = New-Object System.Net.WebSockets.ClientWebSocket
$ct = [System.Threading.CancellationToken]::None
$ws.ConnectAsync([Uri]$t.webSocketDebuggerUrl, $ct).Wait(10000) | Out-Null
function Send($obj) {
  $json = $obj | ConvertTo-Json -Depth 10 -Compress
  $bytes = [Text.Encoding]::UTF8.GetBytes($json)
  $seg = New-Object ArraySegment[byte] -ArgumentList @(,$bytes)
  $ws.SendAsync($seg, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $ct).Wait(10000) | Out-Null
}
function Recv($id) {
  $buf = New-Object byte[] 524288
  for ($i = 0; $i -lt 60; $i++) {
    $seg = New-Object ArraySegment[byte] -ArgumentList @(,$buf)
    $r = $ws.ReceiveAsync($seg, $ct); $r.Wait(20000) | Out-Null
    $n = $r.Result.Count
    if ($n -le 0) { continue }
    $s = [Text.Encoding]::UTF8.GetString($buf, 0, $n)
    try { $o = $s | ConvertFrom-Json } catch { continue }
    if ($o.id -eq $id) { return $o }
  }
  return $null
}
Send @{ id = 1; method = 'Runtime.enable'; params = @{} }
$null = Recv 1
Send @{ id = 2; method = 'Runtime.evaluate'; params = @{ expression = 'document.body ? document.body.innerText.slice(0,4000) : "(no body)"'; returnByValue = $true } }
$res = Recv 2
$ws.CloseAsync([System.Net.WebSockets.WebSocketCloseStatus]::NormalClosure, 'done', $ct).Wait(3000) | Out-Null
$val = if ($res -and $res.result) { $res.result.result.value } else { $null }
if ($null -eq $val) { $val = 'NO_VALUE' }
$val | Out-File -FilePath (Join-Path $PSScriptRoot $OutFile) -Encoding utf8
Write-Output ('SAVED ' + $OutFile + ' len=' + $val.Length)
Write-Output $val.Substring(0, [Math]::Min(1200, $val.Length))
try { Invoke-RestMethod -Uri "http://127.0.0.1:9222/json/close/$id" -TimeoutSec 10 | Out-Null; Write-Output "CLOSED $id" } catch { Write-Output ("CLOSE_FAIL " + $_.Exception.Message) }
