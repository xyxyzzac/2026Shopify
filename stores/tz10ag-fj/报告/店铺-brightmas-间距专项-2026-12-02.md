# brightmas 阳台灯页 · 间距专项（2026-12-02）

对象：Glomyx `templates/product.1to1.json`（brightmas-smart-balcony-lights，product id 15521516421208）
上线范围：**只改间距**（区块上下 margin/padding、卡片间距、段间距、标题与正文间距）；字号/颜色/价格/折扣/划线价/变体逻辑/bundle 计算/文案/结构顺序一律未动。
发布方式：改副本 `189225238616` → 校验 → 推 MAIN `189172285528` 同一文件；未整本发布主题。

---

## 1. 改前 / 改后 / 源页 三总量（同流程、同页面、同口径）

口径：只算主内容区（`#MainContent`），排除 position:fixed 的购物车抽屉；空白总量 = 区域内 >20px 的纯空白带之和。

| 总量 | 改前（副本写回旧正文实测） | 改后（线上正式页） | 源页 kavloxel | 变化 |
|---|---|---|---|---|
| 1440 整页高度 | 11,655 | **11,345** | 12,226 | −310 |
| 1440 空白总量 | 3,778 | **3,230** | 2,492 | −548 |
| 1440 最大单点空白 | 200 @y7842（→ CTA 区） | **168 @y7653**（→ CTA 区） | 145 | −32 |
| 390 整页高度 | 13,740 | **13,578** | 14,077 | −162 |
| 390 空白总量 | 5,476 | **4,972** | 3,780 | −504 |
| 390 最大单点空白 | 197 @y9845（→ 清仓区） | **165 @y9755**（→ 清仓区） | 145 | −32 |

- 改前数字由 `.tools/_gm-space2.cjs copy <w> beforeclean` 得到（把改前正文临时写回副本后实测，随后立即写回改后正文并核对 checksum）。
- 交叉核对：改前线上 MAIN（带 363 注释头那版）实测 11,714 / 3,808 / 201 与 13,740 / 5,476 / 197，与上表 390 完全一致；1440 差 59px 是首屏图加载时机差异。
- 改后数字由 `.tools/_gm-space2.cjs main 1440 afterlive`、`main 390 afterlive` 得到，390 连采两次均为 13,578 / 4,972 / 165。

## 2. 间距清单（21 处，逐条：位置 / 改前 / 改后 / 依据）

| # | 位置（选择器） | 改前 | 改后 | 依据 |
|---|---|---|---|---|
| 1 | `#kb .kb-sec` 区块上下留白（作用于 14 个复刻块） | 56/56 | **48/48** | 源页相邻区块内容间隙 96–100px（=48+48+0），改前 112–115 |
| 2 | `#kb .kb-eye` 小眉题下间距 | 14 | **10** | 源页同类小标题 `h3` margin-bottom 6px，眼题字号更小，取 10 |
| 3 | `#kb h2.kb-h` 区块标题下间距 | 18 | **14** | 源页 `h2` margin-bottom **14px**（computed 实测） |
| 4 | `#kb .kb-sub` 副标题下间距 | 24 | **18** | 源页段落间距 22px，副标题按 18 |
| 5 | `#kb .kb-checks` 清单首行间距 | 18 | **14** | 源页 h2 下 14px |
| 6 | `#kb .kb-cta` 深色 CTA 卡内边距 | 56/40 | **40/32** | 该处改前实测 200px 空白，源页最大 145 |
| 7 | `.kb-cta h2.kb-h` CTA 标题下间距 | 12 | **10** | 源页 h2 下 14，卡内再收 4 |
| 8 | `#festive-balcony` 容器上下留白 | 24 | **16** | 该容器与 CTA 相邻，源页同类 145 以内 |
| 9 | `.fb-head` 区头部下间距 | 28 | **20** | 源页标题下 14–22 |
| 10 | `.fb-caption` 图注上间距 | 14 | **10** | 图注属说明文字，源页图片与说明 8–12 |
| 11 | `.fb-note` 提示条上间距 | 14 | **12** | 段距 1em（12px 字号 → 12） |
| 12 | `.fb-proof` 深色证明卡上间距 | 22 | **18** | 源页段距 22，卡片前取 18 |
| 13 | `.fb-split` 图文分栏上间距 | 56 | **32** | 该处改前实测 162px 空白，源页最大 145 |
| 14 | `.fb-copy` 栏内文字上下 | 38/38 | **24/24** | 源页文字区上下 20–24 |
| 15 | `.fb-copy p` 栏内段落上间距 | 24 | **18** | 源页 p margin-bottom 22 → 段间 18 |
| 16 | `.fb-faq` FAQ 区上间距 | 48 | **32** | 该处到清仓段改前实测 188px，源页 FAQ 区上 96–145 |
| 17 | `.fb-faq>h2` FAQ 标题下间距 | 24 | **16** | 源页 h2 下 14 |
| 18 | `.fb-support` 客服区上间距 | 48 | **32** | 同 16 |
| 19 | 手机 `.fb-clear` 清仓卡上间距 | 40 | **24** | 390 下该处改前实测 165px |
| 20 | 手机 `.fb-split` 上间距 | 32 | **20** | 390 段距 1em |
| 21 | 手机 `.fb-copy` 内边距 | 22/4/0 | **16/4/0** | 390 段距 |

源页依据来源：`.tools/_src-space2.cjs`（1440/390 真浏览器 computed）+ kavloxel CSS chunk；源页 1440 间隙实测 77/96/100/102/104/113/118/120/139/145，390 为 83/95/104/105/107/113/119/120/139/145，h2 margin-bottom 14px、h3 6px、p 16px/1.4 段距 22px。
源页无同位置的项（#2/#7/#10/#11/#12/#19/#20/#21）按「区块间距 ≤64px、段距 1em、不低于源页同类密度」取。

## 3. 文件三项回读（REST 各自下载，2026-12-02 02:46 UTC-8）

| 主题 | 文件 | size | checksum | value sha256(前16) |
|---|---|---|---|---|
| MAIN `189172285528` | `templates/product.1to1.json` | **52,273** | `8a09833f5c4d7d525f78c956074fb451` | `7e6d63fc68f7e235` |
| 副本 `189225238616` | 同上 | **52,273** | `8a09833f5c4d7d525f78c956074fb451` | `7e6d63fc68f7e235` |

`THREE-WAY size true checksum true value true`。
改前：MAIN 52,203 / `92c9feac5e406d19453d4290a42a7b33`（带 363 字节 Shopify 自动注释头），副本 52,203 同值。
本次推的是规范化正文（不含注释头），两主题因此同时落到 52,273 且三项全同 —— 注释头是 Shopify 自动加的，正文一致即内容一致；以后判定仍按「各自下载 size+checksum+value 三项」。

## 4. 线上正式页（不带 preview_theme_id）回读，country AT / EUR

`.tools/_gm-space-integrity.cjs 1440|390`：

| 项 | 1440 | 390 |
|---|---|---|
| HTTP | 200 | 200 |
| 主价格行 | `€29,99` block / 26px，`€99,00` **block** 18px line-through | `€29,99` 26px，`€99,00` block 16px line-through |
| 多买一件 行1/行2 | `€21,00` 18px + 划线 `€29,99` 12px line-through | `€16px` / 划线 12px |
| 合计 | `€42,00` / `€59,98` / save `€17,98` | 同 |
| 长度按钮 | 两行各 4 个，默认 `1m (S)` aria-checked=true | 同 |
| 加购按钮 | `Add to cart` 638×42 @752,554 | 358×48 @16,1027 |
| 字号未变 | `#kb h2.kb-h` 38px、`#kb .kb-sec` padding 48/48 | h2 22px、padding 40/16 |
| 横向溢出 | scrollW 1440 == innerW 1440 | 390 == 390 |

附注：390 下加购按钮 y≈1027，仍在首屏外（与改前一致，本任务未动首屏结构）。

## 5. 截图（`stores/tz10ag-fj/data/店铺/gmx-1to1-balcony-2026-12-01/`）

- 改前 1440：`spacing-beforeclean-1440-p1/p2/p3.png`（1440×4800 / 4800 / 2055）
- 改后 1440：`spacing-afterlive-1440-p1/p2/p3.png`（1440×4800 / 4800 / 1745）
- 改前 390：`spacing-beforeclean-390-p1/p2/p3.png`（390×4800 / 4800 / 4140）
- 改后 390：`spacing-afterlive-390-p1/p2/p3.png`（390×4800 / 4800 / 3978）
- 多买一件框：`spacing-after-bundle-1440.png` 639×409、`spacing-after-bundle-390.png` 358×518
- 早期不稳定样本（图未加载完，docH 22,351 / 27,655）的截图 `spacing-before-390-*` 已作废，不作为证据。

## 6. 只读扫描：其余 6 个 1:1 页 + 首页（未改任何文件）

`.tools/_gm-gap-scan.cjs`（1440，`stores/tz10ag-fj/data/店铺/gmx-gap-scan-2026-12-02.json`）——>64px 的间距：

| 页面 | docH | 超 64px 的间距 |
|---|---|---|
| curtain `/products/diy-led-pixel-curtain-lights` | 4,747 | 74（Daniel P. → More Than Blinking Lights）、72（→ Your Message In Lights） |
| glow `/products/glowlume-lights` | 3,558 | 73（加购 → 图标）、71（→ Easy 10-Min） |
| motor `/products/glomyx-motor-scent` | 5,322 | **106**（Alex M. → FAQ）、76、75 |
| proj `/products/merryglow-christmas-sky-projector-220307684601` | 1,922 | 无 |
| xmas `/products/christmas` | 2,975 | **106**（评价 → Turn Your Festive Setup） |
| cam `/products/glomyx-4k-64mp-flip-screen-digital-camera` | 9,424 | 74（免运条 → CUSTOMER CARE，`#gmx-care`） |
| 首页 `/` | 2,729 | 无 |

结论：间距问题集中在阳台灯页（改前 12 处 >145px），其余页面最大 106px，源页同类最大 145px，属可接受范围；如要统一收紧，motor 与 xmas 两处 106px 是唯二值得动的，等指令。

## 7. 回滚

改前正文：`served-copy-value.json`（52,273B，md5 `13571fafd643fa4618d2a49b78fe45f0`），写回任一主题即可恢复旧间距。

## 8. 未做 / 未验证

- 未动 390 下加购按钮位置（要进首屏需改主图高度，超出「只改间距」边界）。
- 未验证真实移动设备（只做了 1440/390 桌面模拟视口）。
- 剩余三处仍偏大：168（评价→CTA）、148（CTA→清仓）、146（证言→moments），源页最大 145；要再压需动区块 padding 到 40，属下一步决定。
