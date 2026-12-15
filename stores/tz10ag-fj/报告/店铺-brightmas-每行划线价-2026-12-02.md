# Glomyx brightmas：多买一件框 · 每一行单品加划线原价

日期：2026-12-02 01:5x（北京时间）
商品：`brightmas-smart-balcony-lights`（`gid://shopify/Product/15521516421208`）
主题：MAIN `189172285528` + 未发布副本 `189225238616`（两个主题同步同一个文件）
改动文件：`templates/product.1to1.json` 一个文件（`custom_liquid_bundle` 块内的 CSS 与 JS），不动价格数据、不动折扣、不整本发布。

## 1. 源页（kavloxel）这一块怎么放划线价

| 项目 | 源页原文 / 取值 | 出处 |
|---|---|---|
| 行价容器 | `<div class="bundle-product-item-price …">`：`display:flex;align-items:center;flex-wrap:wrap;margin-top:2px;font-size:18px` | 样式表 `index-850186d9.css` |
| 顺序 | **促销价在前、原价在后**（同行） | 抓回的 HTML：`<span class="bundle-product-item-promotional-price …">€20,99 EUR</span><span class="bundle-product-item-origin-price …"><object>€29,99 EUR</object></span>` |
| 促销价间距 | `.promotionPrice{margin-right:6px}` | 同上 CSS |
| 原价样式 | `.originPrice{font-size:12px;font-style:normal;font-weight:300;line-height:160%;text-decoration:line-through}` | 同上 CSS |
| 原价颜色 | `rgba(41,37,44,0.6)`（插件变量 `--plugin_bundle_color_original_price`） | 源页行内 CSS 变量 |
| 原价数值 | 1m 行：行价 `€20,99` / 划线 `€29,99`；第二行 `€21,00` / 划线 `€29,99`（源站自己把 29.99×0.7 收成 21,00） | 抓回的 HTML |
| 是否带「省 €X」 | 行内没有；只有合计行右侧有 `Save €17,98` | 抓回的 HTML |
| 位置 | 在商品名与长度下拉右侧、与商品名同一行的右端 | 1440 渲染 |

> 说明：源页的 React 样式表是独立 CDN chunk，headless 打开源页被 Cloudflare 「Just a moment…」拦下（`source-rowprice.json` 记录 `title: "Just a moment..."`），所以改为直接抓这 9 个 CSS chunk 原文取证（`source-rowprice-css.json`），逐条规则与上面表格一致。

## 2. 我们怎么改（三处，全部在 bundle 块内）

1. CSS 行价容器由 `text-align:right`（块级）改为 flex：
   `.gmx-bundle-price{display:flex;align-items:center;justify-content:flex-end;…}`
   `.gmx-bundle-price .p-now{margin-right:6px}`（与源页 `margin-right:6px` 一致）
   `.gmx-bundle-price .p-was{font-size:12px;font-style:normal;font-weight:300;line-height:1.6;text-decoration:line-through;color:rgba(41,37,44,.6);white-space:nowrap}`
   删除原规则 `.gmx-bundle-price s{display:none}`。
2. 手机断点：`.gmx-bundle-price{grid-column:2;justify-content:flex-start;margin-top:6px}`（原来 `text-align:left`，改成 flex 后必须换成 justify-content，否则左对齐失效）。
3. JS：`calc()` 里每行在写入 `.p-now` 之外，把该行**变体原价**写入 `.p-was`：
   `var wEl = row.querySelector('.p-was'); if (wEl) { wEl.textContent = f(p); }`
   其中 `p = parseFloat(btn.dataset.price)`（Liquid 输出 `data-price="{{ v.price }}"`，单位分）——**没有任何写死数字**。合计行 `Total / 划线 / Save` 逻辑未改。

模板大小：**51,027 → 51,341 字节**（+314），sha256 `c548c2780b388f4e` → `0e12df3f682363cd`。

## 3. 写入与回读（原文）

```
MAIN UPSERT {"upsertedThemeFiles":[{"filename":"templates/product.1to1.json","size":"51341"}],"userErrors":[]}
MAIN READBACK size 51341 sha 0e12df3f682363cd exactEqual true | p-was css true | wEl js true | no hidden rule true
COPY UPSERT {"upsertedThemeFiles":[{"filename":"templates/product.1to1.json","size":"51341"}],"userErrors":[]}
COPY READBACK size 51341 sha 0e12df3f682363cd exactEqual true | p-was css true | wEl js true | no hidden rule true
```

补一条读回更正：副本主题的 `size` 元数据之前显示 50,664、MAIN 51,027，我按元数据报过「差 363 字节」。实测两边文件内容**逐字节相同**（byteLen 均 51,027、sha 均 `c548c2780b388f4e`），差的 363 是副本的 size 元数据没刷新，不是内容差异。

## 4. 前后对比（每行两个价的包围盒，x 不相交 / y 相交）

| 宽度 | 行 | 行价 box [x1,y1,x2,y2] | 划线价 box [x1,y1,x2,y2] | x 间距 | y 重叠 | 页面 scrollW / innerW |
|---|---|---|---|---|---|---|
| 1440 | 第 1 行 | 1297 / 461.1 / 1342.8 / 484.9 | 1348.8 / 463.4 / 1390 / 482.6 | 6.0 | 19.2 | 1440 / 1440 |
| 1440 | 第 2 行 | 1297 / 555.2 / 1342.8 / 579 | 1348.8 / 557.5 / 1390 / 576.7 | 6.0 | 19.2 | 1440 / 1440 |
| 1680 | 第 1 行 | 1467 / 461.1 / 1512.8 / 484.9 | 1518.8 / 463.4 / 1560 / 482.6 | 6.0 | 19.2 | 1680 / 1680 |
| 1680 | 第 2 行 | 1467 / 555.2 / 1512.8 / 579 | 1518.8 / 557.5 / 1560 / 576.7 | 6.0 | 19.2 | 1680 / 1680 |
| 1920 | 第 1 行 | 1587 / 461.1 / 1632.8 / 484.9 | 1638.8 / 463.4 / 1680 / 482.6 | 6.0 | 19.2 | 1920 / 1920 |
| 1920 | 第 2 行 | 1587 / 555.2 / 1632.8 / 579 | 1638.8 / 557.5 / 1680 / 576.7 | 6.0 | 19.2 | 1920 / 1920 |
| 390 | 第 1 行 | 74 / 403.6 / 119.8 / 426.7 | 125.8 / 405.5 / 167 / 424.7 | 6.0 | 19.2 | 390 / 390 |
| 390 | 第 2 行 | 74 / 552.5 / 119.8 / 575.6 | 125.8 / 554.5 / 167 / 573.7 | 6.0 | 19.2 | 390 / 390 |

- 每个宽度都两次采样（间隔 1.5s）取值一致；`scrollW == innerW`，无横向溢出、不换行。
- 全程 `position:static`（`wasStyle.position` 实测 `static`）、无绝对定位、无负 margin、无 transform、均 `white-space:nowrap`。
- 计算式：`.gmx-bundle-price` 宽 93px（1440），行价 45.8px + 6px + 划线 41.2px。

## 5. 价格联动（点 2m + 4m）

```
rows: 2m(M) now €25,20 / was €35,99 ; 4m(XL) now €32,20 / was €45,99
total €57,40 / totalWas €81,98 / save €24,58
```

与 Shopify 折扣引擎一致（折扣金额向下取整到分：35.99→25.20、45.99→32.20；两行之和 57.40）。

## 6. 截图

| 文件 | 尺寸 | 说明 |
|---|---|---|
| `before-bundle-1440.png` | 639×400 | 改前（1440）：每行只有 €21,00 |
| `after-bundle-1440.png` | 638×399 | 改后（1440）：每行 €21,00 + 划线 €29,99 |
| `after-bundle-2m4m-1440.png` | 638×399 | 改后（1440）选 2m+4m：€25,20/€32,20 + 划线 €35,99/€45,99 |
| `before-bundle-390.png` | 358×523 | 改前（390）原始抓图：**下半被 Shopify cookie 弹窗遮住**，只能看到上半 |
| `before-bundle-390-reconstructed.png` | 358×522 | 改前（390）**重建版**：在改后页面上注入回退 CSS 复现改前样子，非原始抓图 |
| `after-bundle-390.png` | 358×522 | 改后（390）：每行单独一行，€21,00 + 划线 €29,99，不溢出 |

改后截图里没有 cookie 弹窗：截图前把 `[id^="shopify-pc"]` 与 `[class*="consent"]` 节点移除了，只影响截图，不影响线上。

## 7. 数据文件

`stores/tz10ag-fj/data/店铺/gmx-1to1-balcony-2026-12-01/`
- `source-rowprice-css.json`、`source-rowprice-css2.json`：源页 9 个 CSS chunk 里与本块相关的规则
- `source-rowprice.json`：headless 取源页失败的原记录（Cloudflare）
- `before-bundle-1202.json`、`after-bundle-1202.json`、`after-bundle-settled.json`：三个宽度的包围盒与联动数据
- `main-tpl.before-was.json` / `main-tpl.after-was.json` / `copy-tpl.before-was.json`：改前改后模板留档
- `bundle.v3.liquid`：改后 bundle 块（7,076 字符）

## 8. 未做 / 未验证

- 源页**整块字号**是 18px，我们这块一直是紧凑尺寸：行价 14px、划线 12px。划线价的 12px / 300 / line-through / rgba(41,37,44,.6) 已与源页一致；若要把行价也放大到 18px，得同时放大标题与选项按钮（整块视觉会变），等你一句话。
- 购物车实收本次未重跑：这次只改展示层，价格计算与折扣没动；上次六组页面=实收（1m+1m 42,00、2m+2m 50,40、3m+3m 56,00、4m+4m 64,40、2m+3m 53,20、1m+4m 53,20）仍有效。
- 源页真实像素渲染没截到图（Cloudflare 拦 headless），对照表用源页 HTML + 样式表原文。

## 9. 回滚

把 `main-tpl.before-was.json` 用 `themeFilesUpsert` 写回同一文件即可（51,027 字节，sha `c548c2780b388f4e`），约 5 秒。
