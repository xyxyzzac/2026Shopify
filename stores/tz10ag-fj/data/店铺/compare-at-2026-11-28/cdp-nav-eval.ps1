param(
  [string]$PageMatch = 'glomyx-4k-64mp-flip-screen-digital-camera',
  [string]$NavUrl = '',
  [string]$ExprFile = '',
  [string]$OutFile = 'cdp-after-reload.json',
  [int]$WaitMs = 9000
)
$ErrorActionPreference = 'Stop'
$expr = [IO.File]::ReadAllText($ExprFile)
$targets = Invoke-RestMethod -Uri 'http://127.0.0.1:9222/json/list' -TimeoutSec 10
$page = $targets | Where-Object { $_.type -eq 'page' -and $_.url -match [regex]::Escape($PageMatch) } | Select-Object -First 1
if (-not $page) { Write-Output "NO_PAGE"; exit 2 }
Write-Output ("PAGE " + $page.url)

$ws = New-Object System.Net.WebSockets.ClientWebSocket
$ct = [System.Threading.CancellationToken]::None
$ws.ConnectAsync([Uri]$page.webSocketDebuggerUrl, $ct).Wait(10000) | Out-Null
if ($ws.State -ne 'Open') { Write-Output ("WS_STATE " + $ws.State); exit 3 }

function Send($obj) {
  $json = $obj | ConvertTo-Json -Depth 12 -Compress
  $bytes = [Text.Encoding]::UTF8.GetBytes($json)
  $seg = New-Object ArraySegment[byte] -ArgumentList @(,$bytes)
  $ws.SendAsync($seg, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $ct).Wait(10000) | Out-Null
}
function Recv($id) {
  $buf = New-Object byte[] 524288
  for ($i = 0; $i -lt 60; $i++) {
    $seg = New-Object ArraySegment[byte] -ArgumentList @(,$buf)
    $t = $ws.ReceiveAsync($seg, $ct); $t.Wait(20000) | Out-Null
    $n = $t.Result.Count
    if ($n -le 0) { continue }
    $s = [Text.Encoding]::UTF8.GetString($buf, 0, $n)
    try { $o = $s | ConvertFrom-Json } catch { continue }
    if ($o.id -eq $id) { return $o }
  }
  return $null
}

Send @{ id = 1; method = 'Runtime.enable'; params = @{} }
$null = Recv 1
Send @{ id = 2; method = 'Page.enable'; params = @{} }
$null = Recv 2

if ($NavUrl) {
  Send @{ id = 3; method = 'Page.navigate'; params = @{ url = $NavUrl } }
  $null = Recv 3
  Start-Sleep -Milliseconds $WaitMs
}

Send @{ id = 4; method = 'Runtime.evaluate'; params = @{ expression = $expr; returnByValue = $true; awaitPromise = $true } }
$res = Recv 4
$ws.CloseAsync([System.Net.WebSockets.WebSocketCloseStatus]::NormalClosure, 'done', $ct).Wait(3000) | Out-Null
if (-not $res) { Write-Output 'NO_RESULT'; exit 4 }
if ($res.result.exceptionDetails) { Write-Output ('EXC ' + ($res.result.exceptionDetails.text) + ' ' + ($res.result.exceptionDetails.exception.description)); exit 5 }
$val = $res.result.result.value
$val | Out-File -FilePath (Join-Path $PSScriptRoot $OutFile) -Encoding utf8
Write-Output ('SAVED ' + $OutFile + ' len=' + $val.Length)
Write-Output $val
