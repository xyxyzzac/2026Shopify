# 每日汇报调度脚本：由计划任务「店铺汇报-1000」「店铺汇报-2200」调用，也可手动运行：
#   powershell -NoProfile -ExecutionPolicy Bypass -File tools\report\run-report.ps1 [-Hours 24]
# 流程：收集数据 → Claude 写汇报（失败则 DeepSeek，再失败用脚本基础版）
#       → 写入桌面「邮件情况.txt」（最新在最上，保留最近 14 次）→ 推进时间窗
# 不发送任何邮件。
param([int]$Hours = 0)

$ErrorActionPreference = 'Continue'
$Root = 'C:\Users\zachary.liu\Desktop\6\2026shopify'
$Node = 'C:\Program Files\nodejs\node.exe'
$Claude = Join-Path $env:USERPROFILE '.local\bin\claude.exe'
$env:Path = "C:\Program Files\nodejs;$(Join-Path $env:USERPROFILE '.local\bin');$env:Path"
[Console]::OutputEncoding = [Text.Encoding]::UTF8
# 管道传给 claude.exe 的提示词必须是 UTF-8，否则中文路径会变乱码
$OutputEncoding = New-Object Text.UTF8Encoding($false)
[Console]::InputEncoding = New-Object Text.UTF8Encoding($false)
Set-Location $Root

$LogDir = Join-Path $Root '.tools\logs'
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
$Log = Join-Path $LogDir 'daily-report.log'
function Log([string]$m) { Add-Content -LiteralPath $Log -Encoding UTF8 -Value "$(Get-Date -Format o) $m"; Write-Host $m }

$stamp = Get-Date -Format 'yyyy-MM-dd-HHmm'
$ReportDir = Join-Path $Root 'docs\每日汇报'
New-Item -ItemType Directory -Force -Path $ReportDir | Out-Null
$Md = Join-Path $ReportDir "$stamp.md"
$Txt = Join-Path ([Environment]::GetFolderPath('Desktop')) '邮件情况.txt'
Log "BEGIN $stamp"

# 1) 收集
$collectArgs = @('tools/report/collect.mjs')
if ($Hours -gt 0) { $collectArgs += @('--hours', "$Hours") }
$out = & $Node @collectArgs 2>&1
$out | ForEach-Object { Log "collect: $_" }
$raw = ($out | Select-String '^OUT=(.+)$' | Select-Object -Last 1).Matches.Groups[1].Value
if (-not $raw -or -not (Test-Path -LiteralPath $raw)) { Log 'FAIL collect 没有产出数据文件'; exit 1 }

# 2) 生成汇报
$prompt = @"
读取原始数据 JSON：$raw
按你的汇报结构写出本次汇报，写入：$Md
现在是北京时间 $(Get-Date -Format 'yyyy-MM-dd HH:mm')。
"@
function Invoke-Claude([hashtable]$envOverride) {
  $saved = @{}
  foreach ($k in $envOverride.Keys) { $saved[$k] = [Environment]::GetEnvironmentVariable($k, 'Process'); [Environment]::SetEnvironmentVariable($k, $envOverride[$k], 'Process') }
  try {
    $res = $prompt | & $Claude -p --agent daily-report --permission-mode acceptEdits --allowedTools 'Read,Write,Glob,Grep' 2>&1
    return ($res | Out-String)
  } finally {
    foreach ($k in $saved.Keys) { [Environment]::SetEnvironmentVariable($k, $saved[$k], 'Process') }
  }
}

$engine = 'claude'
$r = Invoke-Claude @{}
# 网络 / 过载类失败（如 12-19 10:00 的 ECONNREFUSED，多半是电脑刚唤醒网络未就绪）：等 3 分钟重试一次 Claude 再降级。
# 额度类失败（429 / 日限额）不重试，直接走 DeepSeek。
if ((-not (Test-Path -LiteralPath $Md) -or $r -notmatch 'REPORT_OK') -and $r -match 'ECONNREFUSED|Connection refused|ETIMEDOUT|ENOTFOUND|ECONNRESET|socket hang up|fetch failed|Overloaded|\b529\b') {
  Log "WARN Claude 首次失败（网络/过载类），180 秒后重试：$($r.Trim() -replace "`r?`n", ' | ')"
  Start-Sleep -Seconds 180
  $r = Invoke-Claude @{}
}
if (-not (Test-Path -LiteralPath $Md) -or $r -notmatch 'REPORT_OK') {
  Log "WARN Claude 生成失败：$($r.Trim() -replace "`r?`n", ' | ')"
  $ds = [Environment]::GetEnvironmentVariable('DEEPSEEK_API_KEY', 'User')
  if ($ds) {
    $engine = 'deepseek'
    $r = Invoke-Claude @{
      ANTHROPIC_BASE_URL = 'https://api.deepseek.com/anthropic'; ANTHROPIC_AUTH_TOKEN = $ds; ANTHROPIC_API_KEY = $null
      ANTHROPIC_MODEL = 'deepseek-v4-pro'; ANTHROPIC_DEFAULT_OPUS_MODEL = 'deepseek-v4-pro'
      ANTHROPIC_DEFAULT_SONNET_MODEL = 'deepseek-flash'; ANTHROPIC_DEFAULT_HAIKU_MODEL = 'deepseek-flash'
      CLAUDE_CODE_SUBAGENT_MODEL = 'deepseek-v4-pro'
    }
    if (-not (Test-Path -LiteralPath $Md) -or $r -notmatch 'REPORT_OK') { Log "WARN DeepSeek 生成失败：$($r.Trim() -replace "`r?`n", ' | ')"; $engine = '' }
  } else { $engine = '' }
}
if (-not $engine) {
  $engine = 'basic'
  & $Node tools/report/render-basic.mjs $raw $Md 2>&1 | ForEach-Object { Log "render-basic: $_" }
}
if (-not (Test-Path -LiteralPath $Md)) { Log 'FAIL 汇报文件没有生成'; exit 1 }
Log "REPORT $engine $Md"

# 3) 写入桌面 邮件情况.txt：最新一次在最上面，保留最近 14 次（约 7 天）
$sep = "`r`n`r`n" + ('=' * 60) + "`r`n`r`n"
$new = (Get-Content -LiteralPath $Md -Raw -Encoding UTF8) -replace "`r?`n", "`r`n"
$old = if (Test-Path -LiteralPath $Txt) { Get-Content -LiteralPath $Txt -Raw -Encoding UTF8 } else { '' }
$parts = @($new) + @(($old -split [regex]::Escape($sep)) | Where-Object { $_.Trim() } | Select-Object -First 13)
try {
  [IO.File]::WriteAllText($Txt, ($parts -join $sep), (New-Object Text.UTF8Encoding($true)))
  Log "WROTE $Txt"
} catch {
  Log "FAIL 写入桌面文件失败（可能正被占用）：$($_.Exception.Message)；时间窗不推进"
  exit 1
}

# 4) 推进时间窗（只在写入成功后）
& $Node -e "const fs=require('fs');const r=JSON.parse(fs.readFileSync(process.argv[1],'utf8'));fs.writeFileSync('.tools/report-state.json',JSON.stringify({lastSuccessAt:r.windowEnd,lastReport:process.argv[2],engine:process.argv[3]},null,2))" $raw $Md $engine
Log "DONE $engine"
exit 0
