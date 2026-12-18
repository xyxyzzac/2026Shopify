# 店铺登记表（多店结构 · 2026-11-09 重构）

| 字段 | wardrobeclear | tz10ag-fj |
|---|---|---|
| 店铺域名 | `xhj8pg-ir.myshopify.com` | `tz10ag-fj.myshopify.com` |
| 对外域名 | wardrobeclear.com | 店名 glomyx，客服邮箱 support@glomyx.com（对外域名以店铺后台为准） |
| 品类 | 男装 / 女装（服装） | **普货（非服装）** |
| 主市场 | **全球 237 国**（Shopify 支持的全部国家；7 国不支持 BV/CU/HM/IR/KP/AN/SY；2026-11-13 起全球配送） | **欧洲** |
| 币种 | USD | 待确认 |
| 状态 | 已上线；近 30 天 113 单（2026-12-18 实测） | 已开业；近 30 天 10 单，最新订单 2026-12-02（2026-12-18 实测） |
| 目录 | `stores/wardrobeclear/` | `stores/tz10ag-fj/` |
| 授权 token | `.tools/secrets/store-token.json` | `.tools/secrets/store-token-glomyx.json`（旧 `store-token-eu.json` 已不用） |
| 客服邮箱 | support@wardrobeclear.com | support@glomyx.com |

令牌是 24 小时有效的 client_credentials 令牌，由计划任务 `ShopifyTokenRenew`（`.tools/token-renew.ps1`）自动续期。查数据统一用 `node tools/store-query.mjs <wardrobeclear|tz10ag-fj> '<GraphQL>'`。

## 共享 vs 隔离

**共享**（两店同一套）：`AGENTS.md` 规则、`tools/`、`.claude/agents/` 角色定义、`.claude/skills/`

**隔离**（各店独立）：`产品事实库/`、`data/`、`报告/`、任何店铺口径（运费、时效、政策、货币）

> 铁律：**任何"全局事实"只对单店成立**。写文案、改页面、回客服前，先确认引用的是哪家店的 `产品事实库/_全局事实.md`。
