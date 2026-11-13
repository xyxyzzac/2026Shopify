# stores/ — 多店结构说明

2026-11-09 从单店结构重构而来。原根目录下的 `产品事实库/`、`data/`、`报告/`、`prompts/` 已整体迁入 `stores/wardrobeclear/`。

## 历史路径映射（读旧报告时用）

| 旧路径（2026-11-09 之前） | 新路径 |
|---|---|
| `产品事实库/...` | `stores/wardrobeclear/产品事实库/...` |
| `data/店铺/...` | `stores/wardrobeclear/data/店铺/...` |
| `data/售后/...` | `stores/wardrobeclear/data/售后/...` |
| `data/投放/...` | `stores/wardrobeclear/data/投放/...` |
| `报告/...` | `stores/wardrobeclear/报告/...` |
| `prompts/...` | `stores/wardrobeclear/prompts/...` |
| `HANDOFF.md` | `stores/wardrobeclear/HANDOFF.md`（根目录保留索引） |

> **注意**：`stores/wardrobeclear/报告/` 里的历史报告**没有改写路径**，它们内部提到的 `产品事实库/xxx` 一律按上表换算。

## 新增一家店

1. `stores/<domain>/` 建 `产品事实库/`、`data/`、`报告/`
2. 写 `stores/<domain>/STORE.md`：域名、品类、市场、币种、状态、token 位置
3. 在根 `STORES.md` 登记一行
4. 单独走一次 OAuth，token 存 `.tools/secrets/store-token-<别名>.json`
