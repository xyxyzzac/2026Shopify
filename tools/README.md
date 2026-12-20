# tools/ — 工具脚本索引（2026-12-19 CEO 整理）

本目录存放所有生产级脚本，不含临时调试脚本（临时脚本放 `.tools/` 或 `stores/*/data/`）。

---

## 一、核心管线（已投产）

| 脚本 | 用途 | 调用方式 | 状态 |
|---|---|---|---|
| **store-query.mjs** | Shopify Admin API 只读查询 | `node tools/store-query.mjs <wardrobeclear\|tz10ag-fj> '<GraphQL>'` | ✅ 已投产 |
| **order-report.cjs** | 订单汇报（1–5 天聚合） | `node tools/order-report.cjs <天数>` | ✅ 已投产 |
| **report/collect.mjs** | 两店邮箱 + Shopify 订单匹配 | `node tools/report/collect.mjs [--hours 24]` | ✅ 已投产（每日汇报数据源） |
| **report/run-report.ps1** | 每日汇报调度（Claude → DeepSeek → 基础版） | 计划任务 `ShopReport-1000` / `ShopReport-2200` | ✅ 已投产（10:00 / 22:00） |
| **report/render-basic.mjs** | 备用汇报渲染（模型失败时） | 由 `run-report.ps1` 自动调用 | ✅ 已投产 |
| **.tools/token-renew.ps1** | Shopify 令牌自动续期（24h client_credentials） | 计划任务 `ShopifyTokenRenew` | ✅ 已投产（WC + Glomyx） |

---

## 二、拒付风险管线（2026-12-20 已启动部分）

| 脚本 | 用途 | 状态 |
|---|---|---|
| **risk/radar.mjs** | 订单 + 邮件双维度拒付风险标注（C/B/A） | ✅ 已投产（2026-12-20） |
| **risk/chargeback-radar.mjs** | CLI：生成拒付雷达 Markdown / CSV | ✅ 已投产（2026-12-20） |
| **risk/drr-calc.mjs** | DRR / VAMP / ECM 计算 | ⚠️ 待建（阻塞：Oceanpayment 未接入） |
| **roas.mjs** | 真实 ROAS 计算 | 🟡 已存在（Nov 9），需整合 Oceanpayment 拒付数据 |
| **risk/webhook-server.mjs** | Oceanpayment Webhook 接收 | 🟡 可选（方案 B） |

见 [`risk/README.md`](risk/README.md)。

---

## 三、售后与客服

| 脚本 | 用途 | 调用方式 | 状态 |
|---|---|---|---|
| **mail.mjs** | 邮箱操作（check / fetch / send） | `node tools/mail.mjs <command>` | ✅ 已投产（发信需 --approval） |
| **fetch-inbox.cjs** | 拉取邮箱（PEEK 只读） | `node tools/fetch-inbox.cjs <邮箱> [条数]` | ✅ 已投产 |

---

## 四、辅助工具

| 脚本 | 用途 | 状态 |
|---|---|---|
| **shrink-shots.ps1** | PNG/MP4 → JPG 压缩（入库前） | ✅ 已投产 |
| **claude-deepseek.ps1** | DeepSeek 备用启动（Anthropic 不可用时） | ✅ 已投产 |
| **gen-factbase.mjs** | 产品事实库草稿生成 | 🟡 辅助 |

---

## 五、临时与调试（不入 tools/）

- `.tools/` — 临时调试脚本、令牌管理、原始数据（已在 `.gitignore`）
- `stores/*/data/投放/calc/` — 一次性计算脚本（CPA 矩阵、变体 AOV 等）
- `stores/*/data/店铺/核验-*/` — 实测脚本与数据快照

---

## 六、已废弃（归档）

| 脚本 | 原因 | 归档位置 |
|---|---|---|
| `theme-fix/` | 主题修复已迁移到 `.tools/`（临时工作区） | archive/ |
| `theme-live-check/` | 实测脚本已合并到 `stores/*/data/店铺/核验-*/` | archive/ |
| `tools/cli/` | Shopify CLI node_modules，`.gitignore` 已排除 | 本地保留 |
| `tools/lead-*.cjs` / `gm-*.cjs` | 11-14 迁移前的一次性脚本 | 本地保留（不入库） |

---

## 变更记录

- 2026-12-19 00:30 CEO 整理：索引化 tools/ 目录、新增 risk/ 管线待建、明确临时脚本边界。
