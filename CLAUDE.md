@AGENTS.md

## Claude Code 运行说明

- 打开方式：在本目录运行 `claude`，主会话默认以 `ceo` 身份运行（`.claude/settings.json` 的 `"agent": "ceo"`）。
- 员工是 `.claude/agents/` 下的子代理：store-ops / creative / support / analytics / qc-reviewer / triage / daily-report。
- 技能在 `.claude/skills/`。
- 每日汇报：计划任务 `ShopReport-1000`、`ShopReport-2200` 运行 `tools/report/run-report.ps1`，结果写入桌面 `邮件情况.txt`（不发邮件），副本在 `docs/每日汇报/`，日志 `.tools/logs/daily-report.log`。
- Anthropic 不可用时：`tools/claude-deepseek.ps1`。
- 店铺令牌由计划任务 `ShopifyTokenRenew`（`.tools/token-renew.ps1`）自动续期，不要手动改 `.tools/secrets/`。
