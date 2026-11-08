# data/_archive — 大体积中间产物（不入库）

2026-11-09 仓库瘦身：把 8 个体积大、可重新从 Shopify 拉取的快照移到这里，**本目录已在 `.gitignore` 中排除，不会推到 GitHub**。

| 原路径 | 大小 | 说明 |
|---|---|---|
| `data/店铺/fix/final.out.json` | 3.1 MB | 第五轮发布后的全量回查 |
| `data/店铺/fix/theme_scan.out.json` | 3.1 MB | 主题文件关键词扫描原文 |
| `data/店铺/audit-q/products.out.json` | 1.6 MB | products.json 的原始查询回包 |
| `data/店铺/audit-q/products.clean.json` | 1.6 MB | 同上，清洗版 |
| `data/店铺/事实库草稿_工作/products_raw.json` | 1.4 MB | 事实库草稿的原料 |
| `data/店铺/事实库草稿_工作/products_full.json` | 1.3 MB | 同上 |
| `data/店铺/事实库草稿_工作/variants_all.json` | 0.9 MB | 全量变体 |
| `data/店铺/事实库草稿_工作/products_text.json` | 0.8 MB | 纯文本化商品 |

**保留在库里的权威快照**：`data/店铺/products.json`（35 个产品完整数据，1.3 MB）。

需要复查历史结论时，在本机直接读本目录；换机器就用 `shopify store execute` 重新拉一遍，查询语句见 `data/店铺/fix/*.graphql`。
