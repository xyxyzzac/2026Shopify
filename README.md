# WardrobeClear AI 团队 · 使用手册

## 打开方式
用 OpenCode 打开 `C:\Users\zachary.liu\Desktop\6\2026shopify` 文件夹，默认进入 **ceo** 代理。直接对 CEO 说目标，它会派活。
也可以手动切换到某个员工（agent 选择器）：

| 员工 | agent ID | 模型 | 典型指令 |
|---|---|---|---|
| CEO | `ceo` | Claude Opus 5.5 | "这周把拒付率压下来，ROAS 拉到 2.5" |
| 独立站运营 | `store-ops` | Claude Opus 5.5 | "审计 <产品> 详情页并修复" |
| 广告素材 | `creative` | Claude Opus 5.5 + gpt-image + Seedance 2.5 | "给 <产品> 做 5 条 TikTok 素材" |
| 售后客服 | `support` | Claude Opus 5.5 | "处理今天的售后邮件" |
| 投放分析 | `analytics` | Claude Opus 5.5 | "出昨天的真实 ROAS 日报" |
| 质检（子代理） | `qc-reviewer` | GPT-6 Astra | 素材/页面交叉审核 |
| 批量处理（子代理） | `triage` | DeepSeek V4.1 Flash | 邮件分类、数据清洗 |

## 需要老板审批的动作（会弹窗）
- 任何带 `--allow-mutations` 的店铺写入
- `shopify theme push / publish`
- `node tools/mail.mjs send`（发邮件）
永远禁止：删除主题、删除商品、分析员工修改任何东西、自动提交拒付申诉。

## 一次性配置清单
1. Shopify：`shopify store auth --store xhj8pg-ir.myshopify.com --scopes ...`（已发起，浏览器里点允许）
2. 邮箱（sharemail）：网页版开启 IMAP/SMTP，生成客户端授权码，然后在 PowerShell 执行：
   ```powershell
   [Environment]::SetEnvironmentVariable("SHAREMAIL_USER","你的邮箱@wardrobeclear.com","User")
   [Environment]::SetEnvironmentVariable("SHAREMAIL_PASS","客户端授权码","User")
   ```
   重启 OpenCode 后测试：`node tools/mail.mjs check`
   默认服务器 `imap.share-email.com:993` / `smtp.share-email.com:465`，不同时设置 `SHAREMAIL_IMAP_HOST` / `SHAREMAIL_SMTP_HOST`。
3. TikTok Ads：暂用 Ads Manager 每日导出 CSV 到 `data/投放/tiktok/`（按广告粒度，含 spend / conversions / value）。
4. Oceanpayment：拒付与预警报表导出到 `data/投放/oceanpayment/`。
5. 产品事实库：每个在投产品按 `产品事实库/_模板.md` 补齐，标"[老板确认]"的才能进广告。

## 已安装技能（.agents/skills）
`shopify`（官方 AI Toolkit，遥测已关闭）· `shopify-cro-audit` · `product-page-conversion-review-ecommerce` · `ad-conversion-tracking` · `tiktok-ads` · `support-ticket-triage` · `refunds-and-disputes`
全局：`seedance` · `awesome-ai-product-video-workflows` · `find-skills`
