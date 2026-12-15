param(
  [string]$PageMatch = 'glomyx-4k-64mp-flip-screen-digital-camera',
  [string]$Expr = '',
  [string]$ExprFile = '',
  [string]$OutFile = 'cdp-result.json'
)
$ErrorActionPreference = 'Stop'
if ($ExprFile) { $Expr = [IO.File]::ReadAllText($ExprFile) }
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$targets = Invoke-RestMethod -Uri 'http://127.0.0.1:9222/json/list' -TimeoutSec 10
$page = $targets | Where-Object { $_.type -eq 'page' -and $_.url -match [regex]::Escape($PageMatch) } | Select-Object -First 1
if (-not $page) { Write-Output "NO_PAGE for $PageMatch"; exit 2 }
Write-Output ("PAGE " + $page.url)

$ws = New-Object System.Net.WebSockets.ClientWebSocket
$ct = [System.Threading.CancellationToken]::None
$ws.ConnectAsync([Uri]$page.webSocketDebuggerUrl, $ct).Wait(10000) | Out-Null
if ($ws.State -ne 'Open') { Write-Output ("WS_STATE " + $ws.State); exit 3 }

function Send-Cmd($id, $method, $params) {
  $obj = @{ id = $id; method = $method; params = $params }
  $json = $obj | ConvertTo-Json -Depth 12 -Compress
  $bytes = [Text.Encoding]::UTF8.GetBytes($json)
  $seg = New-Object ArraySegment[byte] -ArgumentList @(,$bytes)
  $ws.SendAsync($seg, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $ct).Wait(10000) | Out-Null
}

function Recv-Msg($id) {
  $buf = New-Object byte[] 262144
  for ($i = 0; $i -lt 40; $i++) {
    $seg = New-Object ArraySegment[byte] -ArgumentList @(,$buf)
    $t = $ws.ReceiveAsync($seg, $ct)
    $t.Wait(20000) | Out-Null
    $n = $t.Result.Count
    if ($n -le 0) { continue }
    $s = [Text.Encoding]::UTF8.GetString($buf, 0, $n)
    try { $o = $s | ConvertFrom-Json } catch { continue }
    if ($o.id -eq $id) { return $o }
  }
  return $null
}

Send-Cmd 1 'Runtime.enable' @{}
$null = Recv-Msg 1
Send-Cmd 2 'Runtime.evaluate' @{ expression = $Expr; returnByValue = $true; awaitPromise = $true }
$res = Recv-Msg 2
$ws.CloseAsync([System.Net.WebSockets.WebSocketCloseStatus]::NormalClosure, 'done', $ct).Wait(3000) | Out-Null
if (-not $res) { Write-Output 'NO_RESULT'; exit 4 }
$val = $res.result.result.value
if ($null -eq $val) { Write-Output ('RAW ' + ($res | ConvertTo-Json -Depth 8 -Compress)); exit 5 }
$val | Out-File -FilePath (Join-Path $PSScriptRoot $OutFile) -Encoding utf8
Write-Output ('SAVED ' + (Join-Path $PSScriptRoot $OutFile) + ' len=' + $val.Length)
Write-Output $val
