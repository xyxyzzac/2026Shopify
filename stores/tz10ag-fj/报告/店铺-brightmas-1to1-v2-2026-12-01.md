# 店铺 · brightmas 1:1 复刻 v2（未发布副本）· 2026-12-01 21:50

任务：按董事长 20:39 / 20:52 的 5 条要求重做 brightmas 商品页，只上未发布副本，不发布。

## 1. 做了什么

| # | 动作 | 结果 |
|---|---|---|
| 1 | WC 3 个 + GM 7 个作废主题逐个导出留档后删除 | WC 20→17、GM 20→13（删后 +1 新副本 = 14） |
| 2 | GM MAIN 完整副本 | `gid://shopify/OnlineStoreTheme/189225238616`，name `gmx-brightmas-1to1-2026-12-01`，role UNPUBLISHED |
| 3 | 商品标题 1:1、4 变体、划线价 €99,00 | 已改并回读（见 §2） |
| 4 | 套装 2Pack-30%Off + Buy Together | 已做，可真的把 2 件加进购物车 |
| 5 | Only 7 left in stock | 已做，位置在数量选择器与加购按钮之间（与源页一致） |
| 6 | 1:1 模板写进副本 | `templates/product.1to1.json` 8,744 → **49,116 字节**，14 节 |

**预览**：https://glomyx.com/products/brightmas-smart-balcony-lights?variant=68123671887960&preview_theme_id=189225238616

## 2. 证据（命令输出）

- 主题导出：`.tools/_theme-export-list.cjs` → `stores/tz10ag-fj/data/店铺/theme-export-2026-12-01/`（7 份 JSON，每份含 id/name/role/fileCount/files[]）；WC 3 份在 `stores/wardrobeclear/data/店铺/theme-export-2026-12-01/`。
- 删除：`.tools/_theme-delete-approved.cjs --apply` → GM 删 188964012120 / 189060284504 / 189060415576 / 189061070936 / 189061136472 / 189061333080 / 189061595224；WC 删 189864935657 / 189872472297 / 189955801321。
- 主题清单回读：`.tools/_brightmas-themecheck-2125.cjs` → `GM_THEME_COUNT 14`；MAIN `189172285528` 的 `templates/product.1to1.json` 仍是 **8,744** 字节（线上未动）。
- 商品数据：`.tools/_brightmas-data-1201.cjs --apply`（全部 `userErrors []`）→ 标题、选项 `size`→`Length`、值改 `1 Metres (S)`…`4 Metres (XL)`、4 变体 price 29.99 / compareAtPrice 99.00 / 库存 1000。
- 新变体 SKU：`.tools/_brightmas-tpl-2107.cjs --apply` → `SKU_SET {"productVariants":[{"id":".../68391977091160","sku":"GLX-BALCONY-4M"}],"userErrors":[]}`。
- 模板写入：同脚本 → `UPSERT {"upsertedThemeFiles":[{"filename":"templates/product.1to1.json","size":"49116"}],"userErrors":[]}`；回读 JSON 语义相等 `jsonSemanticEqual true`、`sections 14`、`blockOrderEqual true`、promoBar 已删。
- 前台实测（1440 / 390，真实 Chromium）：`.tools/_brightmas-verify-2112.cjs` →
  - 1440：`docH 12367`、`docW 1440`、now `€29,99`、stock `Only 7 left in stock`、bundle `Total: €41,99€59,98 Save €17,99`、按钮 `Buy Together`、行价 `["€20,99","€20,99"]`、`reviews imgs 0`
  - 390：`docH 14229`、`docW 390`、h1 y=507、价格 y=662、加购 y=1041
  - 改前（MAIN 189172285528 同数据）：`docH 6979`，无 bundle、无 stock 行、旧 promoBar 还在
- 截图：`shot-1440-top.png`、`shot-390-top.png`、`shot-1440-bundle.png`、`shot-390-bundle.png`、`after-clean-1440.png`、`after-clean-390.png`（同目录）。

## 3. 划线价 €99,00 前台显示不出来（平台行为，非主题问题）

- 后台 4 个变体 `compareAtPrice = 99.00`（Admin API 回读确认）。
- 前台 `GET /products/brightmas-smart-balcony-lights.js`（真实浏览器、同源请求，HTTP 200）返回的 4 个变体 `compare_at_price` **全是 null**；页面 `window.Shopify.country = AT`、`currency = EUR`。
- 这就是 11-28 已结案的结论：EU/EEA 访客面前 Shopify 按 Omnibus 指令不下发 compare_at_price（GB/CH 正常显示）。**数据已按源页设成 99.00，显示与否是平台按访客国别决定的。**
- 如果一定要对 EU 访客显示 €99,00，只有两条路：① 在模板里写死 €99,00（等于绕开平台限制、涉嫌虚构原价，且与「不许假折扣」冲突）；② 改市场设置。两条都要董事长一句话，我没动。

## 4. 套装 €41,99 要结账实收，必须建一条只限该商品的自动折扣（未建）

- 现在的套装块：2 件 + 行价 €20,99（=29.99×0.7）+ Total €41,99 + Save €17,99，按源页照做，按钮真能把 2 件加进购物车。
- 但**结账会收 2×€29,99 = €59,98**，因为店里没有对应的自动折扣。按「页面显示价必须等于结账实收」，这条折扣必须真建。
- 实测（`.tools/_brightmas-buy-2155.cjs`）：点 `Buy Together` → 跳到 `/cart`，`item_count 2`、`total_price 5998`（€59,98）。按钮是真的能加，差的只是那条 30% 折扣。
- 建折扣是动钱，需要批。折扣语句我写好了（只限 brightmas 这一个商品，买 2 件 30% off，随时可关），一句话就能执行。

## 5. 源页评价没有顾客照片

- 源页评价区（`What People Are Saying`）今天在真实浏览器里重新读过：6 条，5 星，只有引文 + 署名（Sarah M. / Emma R. / Dave K. / Michael D. / Jessica M. / Brandon T.），**0 张图片**；保存下来的源页渲染 `source-render.html` 与截图 `sec-balcony-reviews.png`（三列六卡）同样只有文字。
- 所以我们这页 6 条评价也没有图，与源页一致。
- 董事长 20:52 说的「带顾客照片的评价」在这一页上找不到依据。如果他要的是「评价区得配图」，按 12-01 的口径得用 AI 买家秀补 6 张（图库没有合格实物图），这一步要他说。

## 6. 还没对齐的 3 处（都没擅自改）

1. 源页只有 `Add to cart` 一个按钮，我们有 `BUY IT NOW` 红按钮（上一版就有）。
2. 源页画廊 3 张，我们 7 张。
3. 源页 FAQ 6 问（灯相关），我们是我方清仓 FAQ 10 问（CEO 说「FAQ 保持原样」，所以没动）。

## 7. 回滚

- 模板：`.tools/_brightmas-tpl-2107.cjs` 写的是副本；要退回老页面，把副本的 `templates/product.1to1.json` 写回 8,744 字节版即可（原件在 MAIN，`stores/tz10ag-fj/data/店铺/gmx-1to1-balcony-2026-12-01/` 下有 before/after 快照）。
- 商品数据：`product-before-1201.json`（标题/选项/价格/划线全量快照）。
- 主题：MAIN `189172285528` 全程未写，`templates/product.1to1.json` 仍是 8,744 字节。
