# 计划任务 WakeToRun 配置 · 2026-12-20

**背景**：2026-12-20 老板批示同意执行 WakeToRun 配置。每日汇报 `ShopReport-1000` / `ShopReport-2200` 在电脑休眠时不运行（WakeToRun=False 默认值），导致 12-19 22:32:27 被系统杀掉（exit code 0xC000013A）。

---

## 执行命令（需管理员 PowerShell）

```powershell
# 配置 ShopReport-1000（每日 10:00 汇报）
$t1 = Get-ScheduledTask ShopReport-1000
$t1.Settings.WakeToRun = $true
Set-ScheduledTask -InputObject $t1

# 配置 ShopReport-2200（每日 22:00 汇报）
$t2 = Get-ScheduledTask ShopReport-2200
$t2.Settings.WakeToRun = $true
Set-ScheduledTask -InputObject $t2

# 验证配置
Get-ScheduledTask ShopReport-1000 | Select-Object TaskName, @{Name='WakeToRun';Expression={$_.Settings.WakeToRun}}
Get-ScheduledTask ShopReport-2200 | Select-Object TaskName, @{Name='WakeToRun';Expression={$_.Settings.WakeToRun}}
```

**预期输出**：
```
TaskName          WakeToRun
--------          ---------
ShopReport-1000        True
ShopReport-2200        True
```

---

## 验证方法

1. **手动测试**：在下次 10:00 / 22:00 前让电脑进入休眠，观察是否自动唤醒并执行汇报
2. **查看日志**：`.tools/logs/daily-report.log` 应显示唤醒后的执行记录
3. **检查输出**：桌面 `邮件情况.txt` 和 `docs/每日汇报/` 应有最新汇报

---

## 注意事项

- **电源设置**：确保电脑插电或电池充足，WakeToRun 仅在交流电源下有效（某些机型）
- **BIOS 设置**：部分机型需在 BIOS 开启"RTC Alarm"或"Wake on RTC"
- **测试建议**：先在非关键时段（如周末）测试一次，确认唤醒机制正常后再依赖

---

**执行人**：老板（需管理员权限）  
**执行时刻**：2026-12-20 老板批准后立即执行  
**验证时刻**：下次 10:00 / 22:00（2026-12-20 10:00 或 22:00）

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
