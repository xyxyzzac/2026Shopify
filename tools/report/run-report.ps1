# 当前任务仅生成本地日报，不调用任何外部模型，不发送客户数据。Astra 复核在人工批准后另行启动。
param([ValidateRange(0,720)][int]$Hours=0,[string]$Replay='')
$ErrorActionPreference='Stop'
$Root=(Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$Node=Join-Path $env:ProgramFiles 'nodejs\node.exe'
if(-not (Test-Path -LiteralPath $Node)){ $Node=(Get-Command node.exe).Source }
[Console]::OutputEncoding=[Text.Encoding]::UTF8
$Entry=Join-Path $PSScriptRoot 'workflow.mjs'
if($Replay){ & $Node $Entry --replay (Resolve-Path -LiteralPath $Replay).Path; exit $LASTEXITCODE }
$Logs=Join-Path $Root '.tools\logs'
New-Item -ItemType Directory -Force -Path $Logs | Out-Null
function Log([string]$m){ Add-Content -LiteralPath (Join-Path $Logs 'daily-report.log') -Encoding UTF8 -Value "$(Get-Date -Format o) $m" }
$Lock=New-Object Threading.Mutex($false,'Local\ShopReport-2026Shopify')
$held=$false
$Code=1
try {
  try { $held=$Lock.WaitOne(0) } catch [Threading.AbandonedMutexException] { $held=$true }
  if(-not $held){ Log 'SKIP 已有汇报在执行'; exit 3 }
  Log 'BEGIN local'
  & $Node $Entry --local-report $Hours ([Environment]::GetFolderPath('Desktop'))
  $Code=$LASTEXITCODE
  if($Code -eq 0){ Log 'DONE local' } else { Log "FAIL local code=$Code，未推进时间窗，查看 .tools/ops/runs" }
} finally {
  if($held){ $Lock.ReleaseMutex() }
  $Lock.Dispose()
}
exit $Code
