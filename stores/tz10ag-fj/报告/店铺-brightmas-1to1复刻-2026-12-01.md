# brightmas 商品页 1:1 复刻（未发布副本预览）· 2026-12-01

> 源页：https://kavloxel.com/products/smart-pixel-curtain-lights?sku=18078033093124166793500000
> 目标页：https://glomyx.com/products/brightmas-smart-balcony-lights?variant=68123671887960
> 预览：https://glomyx.com/products/brightmas-smart-balcony-lights?variant=68123671887960&preview_theme_id=189095772248
> 状态：**只改未发布主题，未发布、未动 MAIN、未改商品数据**

## 0. 副本怎么来的（与原计划不同，需知会）

`themeDuplicate` 两次返回 `{"newTheme":null,"userErrors":[]}`，Glomyx 主题数已到 **20 个上限**，无法新建副本（WC 同样现象，2026-11-30 已记录）。禁删主题，故改用现有未发布主题 **`pdp-motor-1to1-2026-11-28`（id 189095772248）** 作为预览基底：它的文件清单与 MAIN `189172285528`（475 个）比对，**472 个大小完全一致**；差异 3 个文件（`layout/theme.liquid` 6,968 vs 7,534、`sections/gmx-product-grid.liquid`、`config/settings_data.json`）。

- 影响：预览里的站头/站脚与线上可能有细微差别（theme.liquid 少 566 字节，主要是角标隐藏与字号修复那几段）。
- 想 100% 同底：需要删一个作废主题腾位（如 `ZZ-作废-*` 三个），删主题属红线，等指令。

## 1. 改了什么

只写副本里的一个文件：**`templates/product.1to1.json`**（8,744 → **44,629 字节**），`themeFilesUpsert` `userErrors []`，回读 size 44,629、16 个 section。

- 保留 `main-product` 原样（画廊/标题/价格行/选项/数量/加购/信任条/30-day returns/促销条）。
- 删掉 `desc`（原来渲染商品描述，里面是旧版 balcony 文案 + 仓库卡 + FAQ + 客服）。
- 新增 12 个 `custom-liquid` section，顺序即页面顺序：
  `balcony-hero → smart → moment → steps → action → control → wonder → moments → why → reviews → cta → keep`。
- `balcony-keep` 原样内联旧的 `#festive-balcony` 三块（仓库清仓卡 `fb-clear`、FAQ `fb-faq`、客服 `fb-support`）+ 原 style/script/mobile CSS，一个字符没改。
- 商品数据、价格、变体、SKU 全未动；图片全用我们自己的 `cdn.shopify.com`（10 张，无外链、无热链）。

## 2. 逐块对照（源页 ↔ 副本）

| 源页区块 | 副本 | 命中 |
|---|---|---|
| H1 Smart Pixel Curtain Lights… Buy 1, Get 1 Free | main-product 标题（Glomyx™ Smart Balcony Lights） | 文案不同（商品标题，未改数据） |
| 价格 €29,99 / €99,00 | €29,99 / €159,99 | **数值不同**（我们数据） |
| 选项 Length 1/2/3/4 Metres | size 1x1m / 2x2m / 3x3m | **3 vs 4** |
| Only 7 left in stock | 无 | 缺（假库存，CEO 已定不修） |
| 2Pack-30%Off bundle | 无 | **缺** |
| BUY TOGETHER | 无 | **缺** |
| 信任行 4 项（含 Free returns） | 3 行（Ships 48h / Worldwide / Secure）+ 30-day 胶囊 | 按我方口径 |
| THE MAGIC OF CHRISTMAS / Make Your Home Holiday Ready | balcony-hero | ✅ |
| SMART CHRISTMAS LIGHTING / Smart LED Curtain Lights 1M,2M&3M | balcony-smart | ✅ |
| CREATE YOUR CHRISTMAS MOMENT / Holiday magic for your home. | balcony-moment | ✅ |
| From Simple Setup to Holiday Magic + 4 步骤 | balcony-steps（4 卡） | ✅ |
| SEE THE TRANSFORMATION / See Lights In Action（BEFORE/AFTER） | balcony-action（真滑块，可拖动） | ✅ |
| CONTROL THE MAGIC + 3 个 ✓ | balcony-control | ✅ |
| Make your balcony… + 4 图标卡 | balcony-wonder（4 卡） | ✅ |
| One Set. So Many Christmas Moments. | balcony-moments | ✅ |
| Why Customers Choose… + 对比表 5 行 | balcony-why（表 5 行 + 脚注） | ✅ |
| What People Are Saying（6 条 5 星） | balcony-reviews（6 条 5 星） | ✅ |
| Frequently Asked Questions（5 条） | keep 里我方 FAQ（10 条） | 按「FAQ 不动」 |
| Create Christmas Magic at Home + Explore The Lights ↑ | balcony-cta | ✅ |
| CUSTOMER CARE（源页 4 项） | keep 里我方客服卡（Emma/Lucas/时段/2 小时） | 按「客服不动」 |
| 仓库清仓卡（源页无） | keep 里原样保留 | 按「仓库图不动」 |

## 3. 验收数据（真实浏览器，Playwright）

- 1440：`docH 15,416`、`scrollWidth 1440 == innerWidth 1440`；390：`docH 15,222`、`390 == 390` → 无横向溢出。
- `#kb` 里 h2 **11 个**、h3 9 个、评价卡 **6**、星 6、对比表行 **5**、✓ 条目 3、4 卡组 2 组。
- 图片 10 张：`naturalWidth>0` 全通过，host 只有 `cdn.shopify.com`（**0 张外链、0 张裂图**）。
- 保留区：`#festive-balcony .fb-clear` / `.fb-faq` / `.fb-support` 三块全部在，保留区图片 3 张全部加载。
- 价格行三宽度包围盒（`now` 与 `was`）：1440 `752–842` vs `854–922`；1680 `872–962` vs `974–1042`；1920 `992–1082` vs `1094–1162` → **x 区间不相交、y 区间相交**，`was` 均可见（`display` 非 none），字号 26/18px。
- 桌面关键值：h1 24px、ATC 按钮 42px（桌面未被手机规则影响）；正文 `p.kb-p` 17px、h2 38px。
- 客服卡布局：线上与预览 `display:flex; flex-wrap:wrap`、两个子块 40×75、x 665/737 → **一致**（预览容器 1,366 vs 线上 1,266，差 100px 是主题 theme.liquid 差异）。

## 4. 没做到 / 需要董事长定

1. **PDP 头部那 3 块没复刻**：`2Pack-30%Off` bundle 卡、`BUY TOGETHER`、`Only 7 left`。前两块要做就得改商品数据/加关联商品，属「商品数据」；后一块是假库存（已定不修）。
2. **价格与划线价不一致**：我们 €29,99 / €159,99，源页 €29,99 / €99,00。改划线价要动商品数据，未动。
3. **变体 3 vs 4**：源页有 4 Metres (XL)，我们只有 3 个尺寸。加变体属商品数据，未动。
4. **源页评价带顾客照片**，我们只有文字 + 星；源页 FAQ 5 条、我们 10 条（按「FAQ 不动」）。
5. **页面总高 15,416 vs 源页 11,453**：我们的图更宽更高（1254 方图铺到 900 宽），且多了仓库卡/更长 FAQ。
6. 预览基底不是 MAIN 的完整副本（见 §0），站头站脚可能与线上有细微差别。

## 5. 证据文件

- 源页快照：`source-render.html`（674,793 字节）、`source-render-text.txt`、`source-struct.json`、`source-1440.png`、`source-390.png`
- 改前：`before-1440.png`、`before-390.png`、`before-text.txt`
- 改后：`after-1440.png`、`after-390.png`、`after-text.txt`、`verify-after.json`、`price-boxes.json`
- 区块特写：`sec-balcony-*.png`（12 张）
- 模板：`template-1to1-before.json`（改前）、`template-1to1-after.json`（改后）、`preview-product1to1-before.json`（预览主题里原文件，回滚用）
- 保留块切分：`keep-styleBase.html`、`keep-clear.html`、`keep-faq.html`、`keep-support.html`、`keep-mobileCss.html`
- 脚本：`.tools/_kav-browse.cjs`、`_gmx-balcony-probe.cjs`、`_gmx-theme-match.cjs`、`_gmx-keep-extract.cjs`、`_gmx-balcony-build.cjs`、`_gmx-balcony-apply.cjs`、`_gmx-balcony-verify.cjs`、`_gmx-price-boxes.cjs`、`_gmx-support-check.cjs`、`_page-capture.cjs`
- 全部在上述目录：`stores/tz10ag-fj/data/店铺/gmx-1to1-balcony-2026-12-01/`

## 6. 回滚

把 `preview-product1to1-before.json`（8,744 字节）原样 `themeFilesUpsert` 回同一个主题即可，约 5 秒。
