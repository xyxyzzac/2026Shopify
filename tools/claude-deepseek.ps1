# 备用启动：Anthropic API 不可用时，用 DeepSeek 的 Anthropic 兼容接口启动 Claude Code（同一套 agent 与规则）。
# 用法：powershell -NoProfile -ExecutionPolicy Bypass -File tools\claude-deepseek.ps1 [claude 参数...]
# 前提：用户级环境变量 DEEPSEEK_API_KEY 已设置（只设置一次）：
#   [Environment]::SetEnvironmentVariable("DEEPSEEK_API_KEY", (Read-Host "粘贴 DeepSeek key"), "User")
# 模型映射（DeepSeek 官方说明）：claude-opus* → deepseek-v4-pro，claude-sonnet*/claude-haiku* → deepseek-flash。
# 参考：https://api-docs.deepseek.com/quick_start/agent_integrations/claude_code/
$key = [Environment]::GetEnvironmentVariable('DEEPSEEK_API_KEY', 'User')
if (-not $key) { Write-Error '缺少用户级环境变量 DEEPSEEK_API_KEY'; exit 2 }

$env:ANTHROPIC_BASE_URL = 'https://api.deepseek.com/anthropic'
$env:ANTHROPIC_AUTH_TOKEN = $key
Remove-Item Env:ANTHROPIC_API_KEY -ErrorAction SilentlyContinue
$env:ANTHROPIC_MODEL = 'deepseek-v4-pro'
$env:ANTHROPIC_DEFAULT_OPUS_MODEL = 'deepseek-v4-pro'
$env:ANTHROPIC_DEFAULT_SONNET_MODEL = 'deepseek-flash'
$env:ANTHROPIC_DEFAULT_HAIKU_MODEL = 'deepseek-flash'
$env:CLAUDE_CODE_SUBAGENT_MODEL = 'deepseek-v4-pro'
$env:CLAUDE_CODE_EFFORT_LEVEL = 'max'

Set-Location (Split-Path -Parent $PSScriptRoot)
Write-Host '已切换到 DeepSeek 备用模式（仅本窗口有效）。Anthropic 恢复后直接运行 claude 即回到主模式。' -ForegroundColor Yellow
& (Join-Path $env:USERPROFILE '.local\bin\claude.exe') @args
