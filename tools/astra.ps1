# 项目入口。不修改用户的全局配置或登录状态。
param([ValidateSet('ceo','analytics','store-ops','creative','support','triage','qc-reviewer','daily-report')][string]$Role='ceo',[switch]$Check)
$ErrorActionPreference='Stop'
$Root=Split-Path $PSScriptRoot -Parent
$RoleFile=Join-Path $Root ".codex\agents\$Role.toml"
$match=Select-String -LiteralPath $RoleFile -Pattern '^model = "(gpt-6\.3-astra)"$'
if (-not $match) { throw 'Astra 角色配置缺失或模型不一致' }
$Model=$match.Matches[0].Groups[1].Value
$Cli=(Get-Command codex.exe -ErrorAction Stop).Source
if($Check){ Write-Output "$Role : $Model"; & $Cli --version; & $Cli login status; exit $LASTEXITCODE }
& $Cli -C $Root -m $Model -s read-only "先阅读 AGENTS.md 和 .codex/agents/$Role.toml 的 developer_instructions，以 $Role 身份工作。先等待用户任务，不自行运行其他代理或写入。"
exit $LASTEXITCODE
