# 重复 SKU 快照导出说明（2026-11-23）

> 执行人：运营｜时间：2026-11-23 00:26–00:32 CST｜类型：**只读导出**，未对店铺做任何写操作
> 用途：董事长要求「把跟这个品相同但定价不一样的 sku 删掉」→ 删除不可逆，先把两条待删 listing 的完整可重建信息落盘。
> 触发：`stores\wardrobeclear\变更单\2026-11-23-重复SKU改价与删除变更单.md`

---

## 1. 三条 listing（前台只读实查）

| 代号 | product id | handle | 标题 | 变体 | 颜色×码 | 图 | 价格 | 创建时间 |
|---|---|---|---|---|---|---|---|---|
| **T（保留，董事长给的链接）** | `15454997283049` | `fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants` | `(4-Pack)Fall Winter Ultra Soft Wide Leg Breathable Pocket Gym Running Athletic Sweatpants` | **207** | 23×9 | **28** | 全部 **$25.60** | 11-06 12:05:46 |
| **A（待删）** | `15455001116905` | `4-packfall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants-d845` | 与 T **逐字相同** | 180 | 20×9 | 25 | 全部 $19.99 | 11-06 12:07:17 |
| **B（待删）** | `15455000953065` | `4-packfall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpantsthickened-version-a0mn` | T + `(Thickened version)` 后缀 | 180 | 20×9 | 25 | 全部 $23.98 | 11-06 12:07:12 |

三条都发布中（`published_at` 非空），创建时间只差 91 秒——同一批导入产生的重复。

董事长点的那个变体 `67879803814121` = `Rose red + navy blue + light gray + black / XXS`，在 T 里，价 `2560`（$25.60）。它印证了这个 listing 卖的是**四色组合装**（`4-Pack` 不是标题噱头：颜色选项本身就是「四色组合」）。

## 2. 数据来源（为什么不是 Admin API）

三个 token 当前全 401（`{"errors":"[API] Invalid API key or access token ..."}`），后台读不了。本目录全部数据来自**前台公开端点**，只发 GET：

- `https://wardrobeclear.com/products.json?limit=250&page=N` → 定位三条 listing 的 handle
- `https://wardrobeclear.com/products/<handle>.js` → 单品完整可售数据

**能拿到**：标题、描述 HTML、vendor、type、tags、选项与全部变体（id / option1-3 / price / compare_at_price / sku / grams / available / featured_image）、全部图片 URL、`created_at` / `published_at`。
**拿不到（Admin 专属）**：metafields、SEO title/description、商品状态（active/draft/archived）、所属集合、库存数量与位置、翻译资源 id、图片 alt。

所以本快照**足以重建商品骨架与价格**，不足以逐字复原 metafields/SEO。若这两条 listing 有 metafields，恢复后要人工补——现在无法确认它们有没有（Admin 401）。

## 3. 文件清单

| 文件 | 内容 | 校验 |
|---|---|---|
| `snapshot-15454997283049.json` | T 全量（207 变体） | 207 条 variants，价格分布 `[2560]` |
| `snapshot-15455001116905.json` | A 全量（180 变体） | 180 条，价格 `[1999]` |
| `snapshot-15455000953065.json` | B 全量（180 变体） | 180 条，价格 `[2398]` |
| `fetch-summary.json` | 三条的品种/图数/价格分布汇总 | — |
| `list-pages.json` | `products.json` 抓了哪几页、命中哪些 id | — |
| `images-dup-15455001116905/` | A 的 25 张图原件 | 25 个文件、6,737,100 B、**HTTP 200 × 25** |
| `images-dup-15455000953065/` | B 的 25 张图原件 | 25 个文件、6,737,100 B、**HTTP 200 × 25** |
| `images-archive-manifest.json` | 每张图的 pos / 原 URL / 本地文件 / 状态码 / 字节 | 50 条，非 200 为 **0** |
| `variant-prices-before-15454997283049.csv` | **T 的改价前变体价**（回滚依据） | 207 行 |
| `_fetch-2026-11-23.js` / `_archive-images.js` / `_desc-check.js` | 本次三个只读脚本 | — |

## 4. 两个交叉验证（写进证据，不是推断）

1. **A 与 B 的 25 张图逐字节相同**（sha256 逐位比对 `identical: True`）——两条 listing 用的是同一套图，只是 Shopify 文件 ID 不同。所以「B 是加厚版」这件事在图上没有任何体现。
2. **A/B 的颜色集合、变体键完全被 T 覆盖**：`A 的键是否全在 T 里: true / A 独有的键: 0`；B 同样。T 另有 3 个独有颜色：`Orange + Navy Blue + Dark Gray + Rose Red`、`Orange + Navy Blue + Black + Apricot`、`Leopard Print`。删 A/B 不会丢任何颜色选项。
3. **T 的 28 张图与 A/B 的 25 张图文件名无一相同**——保留 T 不会带走 A/B 的图，反之亦然；A/B 的 50 张图已单独归档在本目录。

## 5. 恢复方法（万一要重建）

1. 用 `snapshot-<id>.json` 的 `title` / `description` / `vendor` / `type` / `tags` / `options` 建商品（handle 用 `handle` 字段，保持与原 URL 一致）；
2. 变体按 `variants[]` 逐条建：`option1/option2` → 颜色/尺码，`price` 是**分**（如 `1999` = $19.99），`compare_at_price` 为 `0` 时置空；
3. 图片用 `images-dup-<id>/` 本地原件上传（顺序即 `pos`），原 CDN URL 在 `images-archive-manifest.json` 里；
4. 已知缺口：alt（原数据本来也没有）、SEO、metafields、集合归属、库存——需要人工补。

## 6. 本目录之外的既有问题（不在本次改动范围）

- T 的描述里写 `You can choose between a 4-pack and a 2-pack depending on your needs`，但商品选项只有 `Color: / Size:`，**没有包数选项**——客户按「可选 2-pack」预期下单，会货不对板。这条要另开单（改描述或加包数选项），本次不动。
- 三条 listing 标题几乎相同、T 与 A 逐字相同，属于站内重复内容；删掉 A/B 对 SEO 是正向。
