# tools/risk/ — 拒付风险管线（待建）

本目录用于存放拒付风险计算、Oceanpayment 数据接入、RDR/Ethoca 警报处理相关脚本。

## 当前状态（2026-12-20 CEO 更新）

- **Oceanpayment 数据接入：P0 缺失**
  - 目录 `stores/*/data/投放/oceanpayment/` 为空，无拒付数据
  - 未对接 ODPM 导出 CSV / SFTP 自动下载 / Webhook
  - 无法计算真实 DRR（数据缺失）
- **预警产品未开通确认**：
  - Visa RDR / Ethoca 状态未知（调研报告 §二：钱海支持，单价未公开）
  - High Fraud Risk Alert（钱海自有扫描）是否配置规则？
  - TC40/SAFE 欺诈通知 → 退款流程未建立（不退款 85%+ 变拒付）
- **真实 ROAS 管线**：
  - `tools/roas.mjs` 已存在（Nov 9），需整合 Oceanpayment 拒付数据后完整计算
  - 公式：`(GMV − 退款 − 拒付金额 − 拒付手续费) / 广告花费`
- **拒付雷达已建**：
  - `tools/risk/radar.mjs` + `chargeback-radar.mjs`（2026-12-20 新建）
  - 功能：订单超时 + 邮件情绪标注 → C/B/A 三级风险清单

## 待办（优先级）

1. **P0 · Oceanpayment 接入**：
   - 方案 A：ODPM 每日导出 CSV 到本地（手工或自动化）
   - 方案 B：开通 Webhook 推送到本地服务（`tools/risk/webhook-server.mjs`）
   - 方案 C：SFTP 定时拉取 `TRANSACTIONS_DETAILS`
2. **P1 · 拒付率计算脚本**：
   - `tools/risk/drr-calc.mjs`：读取 Oceanpayment CSV + Shopify 订单 → 计算 DRR / VAMP / ECM
   - 输出：`stores/*/报告/投放/<日期>-拒付率.md`
   - 触发：DRR ≥0.8% 警告 / ≥3% 报警
3. **P1 · RDR/Ethoca 对接**：
   - 确认钱海账户是否已开通
   - 警报 → 本地 → 自动退款决策（按金额阈值）
4. **P2 · 真实 ROAS 管线**：
   - `tools/risk/roas-calc.mjs`：TikTok Ads CSV + Shopify 订单 + Oceanpayment 拒付 → 真实 ROAS
   - 按素材归因

## 参考文档

- `stores/wardrobeclear/报告/oceanpayment-调研.md`（§一拒付率阈值、§二预警产品、§三程序化接入）
- `docs/当前口径.md` §二（DRR 3% / 0.8% / VAMP 1.5% / ECM 1.5%）
- `AGENTS.md` §北极星指标（真实 ROAS 公式）
