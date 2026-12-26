# WardrobeClear AI 团队 · 使用手册

> **2026-12-26 · [邮件分工与最新交接](docs/mail/README.md)**　两店日常邮件由 Grok Bot 负责。Codex 默认只读复核，不主动接管、重复发信或安排值班。先读 交接索引 及其最新记录。仅汇报首次未回、新追问未答和退信待补发。云端不可据旧快照判断实时状态。 以下旧邮件分工及排班冲突时以此为准。

## 打开方式
在项目目录打开 PowerShell，运行 `node tools/astra.mjs`，默认 ceo；可通过 `node tools/astra.mjs support` 等选择角色。使用 `node tools/astra.mjs --check` 检查当前 CLI 登录状态。项目配置只在本仓库生效，不修改全局设置。角色文件位于 `.codex/agents/`。

| 员工 | 子代理 | 模型 | 典型指令 |
|---|---|---|---|
| CEO | `ceo`（主会话） | GPT-6.3 Astra | "这周把拒付率压下来，ROAS 拉到 2.5" |
| 独立站运营 | `store-ops` | GPT-6.3 Astra | "审计 <产品> 详情页并修复" |
| 广告素材 | `creative` | GPT-6.3 Astra + gpt-image + Seedance 2.5 | "给 <产品> 做 5 条 TikTok 素材" |
| 售后客服 | Grok Bot 主责，`support` 只读复核 | 独立程序 | 核对邮件交接记录 |
| 投放分析 | `analytics` | GPT-6.3 Astra | "出昨天的真实 ROAS 日报" |
| 质检 | `qc-reviewer` | GPT-6.3 Astra | 素材/页面交叉审核（只读，只写 qc.md） |
| 批量处理 | `triage` | GPT-6.3 Astra | 邮件分类、数据清洗（不执行命令，只写 data/） |
| 每日汇报 | `daily-report` | GPT-6.3 Astra | 10:00 / 22:00 自动写桌面 `邮件情况.txt` |

## 需要老板审批的动作（Codex 默认只读，不依赖旧运行器钩子）
- 任何带 `--allow-mutations` 的店铺写入
- `shopify theme push / publish`
- `node tools/mail.mjs send`（发邮件）
永远禁止：删除主题、删除商品、分析员工修改任何东西、自动提交拒付申诉。

## 配置与数据接入

### Shopify
令牌由计划任务 `ShopifyTokenRenew`（`.tools/token-renew.ps1`）自动续期（24 小时 client_credentials），不需要手动授权。

### 邮箱（sharemail）
网页版开启 IMAP/SMTP，生成客户端授权码，在 PowerShell 设置环境变量：
```powershell
[Environment]::SetEnvironmentVariable("SHAREMAIL_USER","你的邮箱@wardrobeclear.com","User")
[Environment]::SetEnvironmentVariable("SHAREMAIL_PASS","客户端授权码","User")
```
重启终端后测试：`node tools/mail.mjs check`

### TikTok Ads 与 Oceanpayment
- TikTok Ads：暂用 Ads Manager 每日导出 CSV 到 `stores/*/data/投放/tiktok/`
- Oceanpayment：拒付与预警报表导出到 `stores/*/data/投放/oceanpayment/`（**当前未对接，优先级 P0**）

### 产品事实库
每个在投产品按 `stores/<商店>/产品事实库/_模板.md` 补齐，标"[老板确认]"的才能进广告。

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

## 已安装技能（.claude/skills）
`shopify`（官方 AI Toolkit，遥测已关闭）· `shopify-cro-audit` · `product-page-conversion-review-ecommerce` · `ad-conversion-tracking` · `tiktok-ads` · `support-ticket-triage` · `refunds-and-disputes`
全局：`seedance` · `awesome-ai-product-video-workflows` · `find-skills`

## 本地经营监控（2026-12-21）

两次标准采集后查看 `.tools/ops/latest.md`。口径、数据接入、回放和实验见 [运营工作流](tools/report/OPERATIONS.md)。定时报告本地生成，Astra 为唯一 AI 复核角色，默认不外发数据。
