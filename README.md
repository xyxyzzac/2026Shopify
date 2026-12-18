# WardrobeClear AI 团队 · 使用手册

## 打开方式
在 `C:\Users\zachary.liu\Desktop\6\2026shopify` 目录运行 `claude`（Claude Code），默认进入 **ceo** 身份。直接对 CEO 说目标，它会派活给员工子代理（`.claude/agents/`）。
Anthropic API 不可用时，运行 `tools\claude-deepseek.ps1` 用 DeepSeek 备用启动。

| 员工 | 子代理 | 模型 | 典型指令 |
|---|---|---|---|
| CEO | `ceo`（主会话） | Claude Opus 5.5 | "这周把拒付率压下来，ROAS 拉到 2.5" |
| 独立站运营 | `store-ops` | Claude Opus 5.5 | "审计 <产品> 详情页并修复" |
| 广告素材 | `creative` | Claude Opus 5.5 + gpt-image + Seedance 2.5 | "给 <产品> 做 5 条 TikTok 素材" |
| 售后客服 | `support` | Claude Opus 5.5 | "处理今天的售后邮件" |
| 投放分析 | `analytics` | Claude Opus 5.5 | "出昨天的真实 ROAS 日报" |
| 质检 | `qc-reviewer` | Claude Opus 5.5 | 素材/页面交叉审核（只读，只写 qc.md） |
| 批量处理 | `triage` | Claude Opus 5.5 | 邮件分类、数据清洗（不执行命令，只写 data/） |
| 每日汇报 | `daily-report` | Claude Opus 5.5 | 10:00 / 22:00 自动写桌面 `邮件情况.txt` |

## 需要老板审批的动作（`.claude/hooks/guard.mjs` 强制，会弹窗）
- 任何带 `--allow-mutations` 的店铺写入
- `shopify theme push / publish`
- `node tools/mail.mjs send`（发邮件）
永远禁止：删除主题、删除商品、分析员工修改任何东西、自动提交拒付申诉。

## 一次性配置清单
1. Shopify：每家店各授权一次（店铺清单见 `STORES.md`）：
   - wardrobeclear：`shopify store auth --store xhj8pg-ir.myshopify.com --scopes ...`
   - tz10ag-fj：`shopify store auth --store tz10ag-fj.myshopify.com --scopes ...`
2. 邮箱（sharemail）：网页版开启 IMAP/SMTP，生成客户端授权码，然后在 PowerShell 执行：
   ```powershell
   [Environment]::SetEnvironmentVariable("SHAREMAIL_USER","你的邮箱@wardrobeclear.com","User")
   [Environment]::SetEnvironmentVariable("SHAREMAIL_PASS","客户端授权码","User")
   ```
   重启 OpenCode 后测试：`node tools/mail.mjs check`
   默认服务器 `imap.share-email.com:993` / `smtp.share-email.com:465`，不同时设置 `SHAREMAIL_IMAP_HOST` / `SHAREMAIL_SMTP_HOST`。
3. TikTok Ads：暂用 Ads Manager 每日导出 CSV 到 `data/投放/tiktok/`（按广告粒度，含 spend / conversions / value）。
4. Oceanpayment：拒付与预警报表导出到 `data/投放/oceanpayment/`。
5. 产品事实库：每个在投产品按 `stores/<商店>/产品事实库/_模板.md` 补齐，标"[老板确认]"的才能进广告。

## 目录约定
- `stores/<商店>/`：各店独立的产品事实库、数据、素材、报告、变更单（详见 `AGENTS.md`、`STORES.md`）。
- `data/`（根目录）：`tools/mail.mjs`、`tools/stats.mjs` 的工作目录，仍在使用。
- `docs/`：跨店铺的汇报与说明；`docs/汇报/` 存放 CEO 汇报、邮箱方案等历史文档。
- `archive/`：只读归档，不再更新（例如 2026-11-09 迁移到 `stores/` 之前的旧副本）。

## 入库规则（2026-12-17 起）
- `stores/*/data/` 下的 PNG 截图和 MP4 不入库，只留本机。需要作为证据提交时，先转 JPG：
  `powershell -NoProfile -File tools\shrink-shots.ps1 <目录或文件>`，再提交生成的 `.jpg`。
- 不入库：浏览器配置目录（`_chromeprofile/`、`_edgeprofile/`）、`.whl`、pip 缓存、`__pycache__`、密钥、客户 PII（见 `.gitignore`）。
- 文件名不要直接用超长的商品 handle 拼路径（Windows 路径上限 260 字符），可用商品 ID 或截断。
- 首次在新电脑上克隆前建议执行：`git config --global core.longpaths true`。

## 已安装技能（.agents/skills）
`shopify`（官方 AI Toolkit，遥测已关闭）· `shopify-cro-audit` · `product-page-conversion-review-ecommerce` · `ad-conversion-tracking` · `tiktok-ads` · `support-ticket-triage` · `refunds-and-disputes`
全局：`seedance` · `awesome-ai-product-video-workflows` · `find-skills`
