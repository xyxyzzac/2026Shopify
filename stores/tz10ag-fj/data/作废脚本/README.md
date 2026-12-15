# 作废脚本（禁止再运行）

来源：`C:\Users\zachary.liu\Desktop\6\2026shopify\.tools\`
归档时间：2026-11-28 04:43 左右 / 归档人：运营（作战室线）
依据：CEO 2026-11-28 群内指令 —— `.tools/gm-g10b-*` 五个脚本不要再跑，要留档就移到本目录。

| 脚本 | 原作用 | 为什么作废 |
|---|---|---|
| `gm-g10b-cam-suffix.cjs` | 第 15 行显式 `productUpdate({id, templateSuffix:'1to1'})` | 04:39:25 把相机 `templateSuffix` 从 `1to1-cam` 写成 `1to1`，相机页错挂 brightmas 模板（G6 §6c 登记的回归） |
| `gm-g10b-verify.cjs` | 只读校验 | 同批会话产物，一起归档以免误跑 |
| `gm-g10b-metrics.cjs` | 只读指标 | 同上 |
| `gm-g10b-live.cjs` | 抓前台 | 同上 |
| `gm-g10b-src-bm.cjs` | 抓源页 | 同上 |

**规矩（CEO 2026-11-28 定）**
1. Glomyx 店商品写操作只在作战室这条线做；别的会话只读，不许 `productUpdate` / `productSet` / `themeFilesUpsert`。
2. 每次写完商品，回读必须带 `templateSuffix`，与预期不一致即视为失败并立刻回滚。
3. 改描述只传 `id` + `descriptionHtml`；改模板绑定只传 `id` + `templateSuffix`；绝不回传整个 product 对象。
