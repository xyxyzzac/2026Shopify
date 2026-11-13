# 店铺登记表（多店结构 · 2026-11-09 重构）

| 字段 | wardrobeclear | tz10ag-fj |
|---|---|---|
| 店铺域名 | `xhj8pg-ir.myshopify.com` | `tz10ag-fj.myshopify.com` |
| 对外域名 | wardrobeclear.com | 待确认 |
| 品类 | 男装 / 女装（服装） | **普货（非服装）** |
| 主市场 | **全球 237 国**（Shopify 支持的全部国家；7 国不支持 BV/CU/HM/IR/KP/AN/SY；2026-11-13 起全球配送） | **欧洲** |
| 币种 | USD | 待确认 |
| 状态 | 已上线，0 单，待投放 | 已搭建，未开业（密码页） |
| 目录 | `stores/wardrobeclear/` | `stores/tz10ag-fj/` |
| 授权 token | `.tools/secrets/store-token.json` | `.tools/secrets/store-token-eu.json` |

## 共享 vs 隔离

**共享**（两店同一套）：`AGENTS.md` 规则、`tools/`、`.opencode/agents/` 角色定义、`.agents/skills/`

**隔离**（各店独立）：`产品事实库/`、`data/`、`报告/`、任何店铺口径（运费、时效、政策、货币）

> 铁律：**任何"全局事实"只对单店成立**。写文案、改页面、回客服前，先确认引用的是哪家店的 `产品事实库/_全局事实.md`。
