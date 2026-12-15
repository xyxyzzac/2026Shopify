# 店铺-brightmas 空白排查与修复（2026-12-02）

> 任务来源：董事长截图点名「curtain 页」4 处大片空白 → CEO 派工（查明根因、修好、给以后不再出现的方案）。
> 结论先说：**截图里的页面不是 curtain，是 brightmas。** 4 处空白有 3 个不同根因，其中 2 个已修好上线，剩下 1 个（两栏不等高的中段空洞）要给方案、需要拍板。

## 0. 页面认错（关键更正）

| 判据 | 董事长截图 | brightmas（`/products/brightmas-smart-balcony-lights`） | curtain（`/products/diy-led-pixel-curtain-lights`） |
|---|---|---|---|
| 商品标题 | Smart Pixel Curtain Lights … Buy 1, Get 1 Free | 同左 | DIY LED Pixel Curtain Lights – App-Controlled Animated Christmas Display Screen |
| 选项 | Length: 1 Metres (S) | Length：1/2/3/4 Metres (S/M/L/XL) | Size：3.3 ft x 3.3 ft (1m x 1m) 等三档 |
| Buy Together 块 | 有 | 有（`.gmx-bundle`） | 无 |
| 模板文件 | — | `templates/product.1to1.json` | `templates/product.1to1-curtain.json` |

curtain 页真实渲染（1440）：`docH 4,708`、空白总量 `217px`，画廊、价格行、promoBar、30-day returns、评价区都在，没有整块空白；它没有 bundle 块，因此董事长圈的 ② 不可能是它。

## 1. 四个空白的根因（逐条给证据）

| 编号（董事长图） | 现象 | 根因 | 证据 | 状态 |
|---|---|---|---|---|
| ① 左栏画廊整块白 | 首屏左侧大片纯白 | 6 张商品图（500KB–1.5MB）加载完成前，图位没有底色，等于白页 | 关 JS 时 `.gmx-price` 等文字都在，只有图位空；给 `.hdt-ratio` 加 `background:#f4f4f5` 后实测 `rgb(244,244,245)` | 已修 |
| ② Buy Together 下方空框 | 圆角浅底空白条 | 行价 / Total / Save 在 HTML 里是空 span，全部靠 JS `calc()` 填；JS 未跑或未跑完就是空框 | `javaScriptEnabled:false` 实测 `.gmx-bundle-total` 文本只有 `Total: Save`（改前） | 已修 |
| — 同上，空状态框 | 按钮下方 16px 空占位 | `.gmx-bundle-msg{min-height:16px}` 常驻占位 | 改后 `display:none`、高度 0 | 已修 |
| ③ 30-day returns 下方大块白 | 右栏底下大片留白 | 两栏不等高：左栏缩略图在 y≈880 结束，右栏内容到 y≈1247，下一区块从 y≈1415 开始 → 左栏空 ≈450px、右栏底空 ≈168px | 1440 实测当页 `docH 12,221` 时主内容区仍有 90–140px 段间隙与中段空洞 | **未修，待拍板** |
| ④ hero / features 下方两条 80–100px | 区块之间 | section 间距：`.kb-sec` padding 48/48 + 内容 margin，实测 90–140px；源页同类 104–145px | 源页 kavloxel 实测（b24）：77/96/100/102/104/113/118/120/139/145 | 不算超标，未动 |

## 2. 已上线的修改（只改 `templates/product.1to1.json` 一个文件）

| 项 | 改前 | 改后 |
|---|---|---|
| 行价 | `<span class="p-now"></span><s class="p-was"></s>`（空） | `{{ gmx_dp \| money }}` / `{{ gmx_was \| money }}` |
| Total | `<span class="gmx-total"></span><s class="gmx-total-was"></s>`（空） | `{{ gmx_total \| money }}` / `{{ gmx_total_was \| money }}` |
| Save | `<span class="gmx-total-save"></span>`（空） | `{{ gmx_save \| money }}` |
| 计算口径 | 前端 JS `p - floor(p*0.3)`，划线 = `data-was`（折扣前价） | 服务端同口径：`gmx_disc = price*30/100`（整数除法即向下取整）、`gmx_dp = price - gmx_disc`、`gmx_was = price`、`total = dp*2`、`save = total_was - total`，**数字全部取自 `product.variants.first`，无硬编码** |
| 空状态框 | `min-height:16px` 常驻 | `.gmx-bundle-msg:empty{display:none;min-height:0;margin-top:0}` |
| 图片位 | 无底色 | `.hdt-product__media .hdt-ratio,.hdt-product__media-item .hdt-ratio{background:#f4f4f5}`（只在本页 style 里，其他页不受影响） |

文件三值（REST 各自下载，MAIN `189172285528`）：

| 时点 | size | checksum | updated_at |
|---|---|---|---|
| 改前 | 52,273 | `8a09833f5c4d7d525f78c956074fb451` | 2026-12-01T10:46:57-08:00 |
| 第一次（服务端渲染，口径错） | 52,859 | `c5bef3c406bea4c9715d4a6556b95c7b` | 2026-12-01T11:43:59-08:00 |
| 最终（口径改为折扣前价） | 52,596 | `5cae0a994ee529da22602ad4f0d17e82` | 2026-12-01T11:44:32-08:00 |

> 第一次口径错在：我把划线基准取成了 `compare_at_price`（99,00），服务端算成 `€198,00 / Save €156,00`；关 JS 实测抓出来，立刻改成折扣前价（29,99），与 JS 的 `data-was` 一致。改动只影响首帧，现在服务端与 JS 结果一致。

## 3. 验收（改后实测）

**关 JS（首帧服务端输出）**

```
total: "Total: €42,00€59,98 Save €17,98"    ← 改前是 "Total: Save"
msg:   text "" , display none , 高度 0
price: "€29,99 €99,00"
```

**开 JS 交互**

| 场景 | 行价 | 合计 |
|---|---|---|
| 默认 1m + 1m | €21,00 / 划线 €29,99 ×2 | `Total: €42,00 €59,98 Save €17,98` |
| 选 2m + 4m | €25,20 / 划线 €35,99；€32,20 / 划线 €45,99 | `Total: €57,40 €81,98 Save €24,58` |

**几何**（`position:static`，无绝对定位/负 margin）

| 宽度 | 行价 x | 划线 x | 是否相交 | scrollWidth |
|---|---|---|---|---|
| 1440 | 1280–1343 | 1349–1390 | 否（间距 6） | 1440 == innerW |
| 390 | 74–130 | 136–177 | 否（间距 6） | 390 == innerW |

**截图**

- 改后 bundle：`stores/tz10ag-fj/data/店铺/gmx-blank-2026-12-02/bundle-after-firstpaint-1440.png`（638×384）、`...-390.png`（358×494）
- 改后首屏：`page-after-firstpaint-1440-p1.png`（1440×1500）、`page-after-firstpaint-390-p1.png`（390×1500）
- 改前同位置：`brightmas-smart-balc-before-1440-00000..13500.png`

## 4. 未修的那一处（③ 两栏不等高的中段空洞）——需要拍板

三栏结构：左栏（画廊 + 缩略图，约 880px 高）、右栏（标题→价格→选项→数量→加购→bundle→信任条→returns，约 1,247px 高）、下一区块从 1,415px 开始。左栏比右栏矮 367px，这 367px 在页面上就是白。

**方案 A（推荐，只加一条 CSS，不动内容）**：左栏 `position:sticky; top:80px`，滚动时画廊跟着走，空白被画廊填住。风险：需要同时给容器 `align-self:start`。
**方案 B**：把右栏的信任条（Ships within 48 hours / Worldwide delivery / Secure payments）与 30-day returns 移到左栏缩略图下面，两栏高度接近；改动 DOM 顺序，偏离源页。
**方案 C**：把 main-product 区块底部 padding 从 48 压到 24，只减 24px，不解决根子。

我建议 A；B 会动结构顺序，源页对不上；C 只是化妆。

## 5. 以后不再出现的机制

1. **价格/合计不许只靠 JS**：任何 1:1 模板改完必须跑 `.tools/_gm-nojs-check.cjs <url>`（`javaScriptEnabled:false`），关键数字（售价、划线价、合计、Save）必须出现在 HTML 里，否则算没改完。
2. **图片位必须有底色与尺寸**：`.hdt-ratio` 一律带浅灰底，防首帧白块；今天已在本页生效。
3. **本机看前台必须走 CDN 代理**：这台机器访问 `cdn.shopify.com` 一律 `ECONNRESET`，直接截图会把「本机网络问题」误判成「店铺图裂/空白」。统一用 `.tools/_gm-shot-proxy.cjs`（重写 `cdn.shopify.com` → `glomyx.com/cdn/shop`）出图。
4. 出图前移除 cookie 弹窗（`[id^="shopify-pc"]`），`page.screenshot` 用文档坐标 `clip`，元素尺寸用 PNG 头自证。

## 6. 其他页扫描（只读，未改）

- curtain（`diy-led-pixel-curtain-lights`）：1440 `docH 4,708`、空白 `217px`（y0 145 + y2389 72）。
- brightmas：1440 `docH 12,221`、空白 1,350px，分 9 段，最大 140 段间距（y0 顶部），其余 90–140 均为段间距，与源页 104–145 同量级。
- 其余 1:1 页未逐页扫（本轮范围只到这两个）。

## 7. 命令与文件

- 写入：`.tools/_gm-bundle-firstpaint.cjs --apply`（首批）、`.tools/_gm-bundle-firstpaint2.cjs --apply`（口径修正）
- 复查：`.tools/_gm-nojs-check.cjs <url> [width]`、`.tools/_gm-bundle-accept.cjs <width>`、`.tools/_gm-blank-final.cjs`、`.tools/_gm-block-dump.cjs`
- 数据：`stores/tz10ag-fj/data/店铺/gmx-blank-2026-12-02/`（`main-tpl.before-firstpaint.json`、`main-tpl.after-firstpaint.json`、`main-tpl.after-fix2.json`、`bundle.before-fix2.liquid`、`bundle.after-fix2.liquid`、`bundle-accept-1440.json`、`bundle-accept-390.json`、`after-firstpaint-live-1440.json`、各截图）
- 写入线：`stores/wardrobeclear/报告/写入线状态.md`（本轮 HOLDING → RELEASED）

---

## 8. 两栏高度与区块白条收敛（2026-12-02 04:1x 上线 MAIN）

### 8.1 改了什么（5 处，全在 `templates/product.1to1.json`，未动价格/折扣/划线价/文案/图片）

| # | 位置 | 改前 | 改后 | 为什么是这个值 |
|---|---|---|---|---|
| 1 | `sections['main-product'].blocks[_product-medias].settings.image_ratio` | `adapt_image` | `portrait` | 主图从 658×658 变 658×987（×1.5），把左栏可视内容底从 936 提到 1,132，靠近右栏底 |
| 2 | 同上 `settings.media_size` | `medium` | `large` | 列宽 658→668，左栏再高 2px；配合 1，两栏底差落到 91（预览实测） |
| 3 | `balcony-hero` 样式里 `#kb .kb-sec` | `padding:48px 0` | `padding:28px 0` | 相邻两个 `.kb-sec` 各 28 + 28 = **56px**，正好落在要求的 56±8 |
| 4 | 同上手机断点 `#kb .kb-sec` | `padding:40px 16px` | `padding:24px 16px` | 手机两节之间 80→48px，等比例收，不改变结构 |
| 5 | `sections['main-product'].settings.padding_bottom` | `100`（`padding_rate:50`） | `28`（rate 不变） | 主商品区底部不再多留 58px，与 `.kb-sec` 的 28 相加 ≈56 |
| 6 | `custom_liquid_bundle` 块 | `.gmx-bundle-total{margin:12px 0}`、`.gmx-bundle-item{}` | `margin:8px 0`、`margin:5px 0` | 右栏整体矮 44px，让两栏底差进一步收窄（只动上下间距，不动字号） |
| 7 | `balcony-hero` 样式尾部 | 无 | `.hdt-section + .hdt-section{margin-top:0!important}` | 按 CEO 口径在本页作用域清掉主题默认相邻区块上边距（实测该页原本就是 0，加上作为兜底） |

### 8.2 实测（1440，真实浏览器，CDN 走代理，去掉 cookie 弹层与 sticky 加购条）

| 指标 | 改前 | 改后（线上） | 差 |
|---|---|---|---|
| 整页高度 docH | 12,077 | **11,634** | −443 |
| 左栏可视内容底（媒体区） | 936 | **1,132** | +196 |
| 右栏可视内容底 | 1,218 | **1,267** | +49 |
| 两栏底差 | **282** | **135** | −147 |
| 内容空白总量 | 1,793 | **1,301** | −492（−27%） |
| 最大单点白条 | 159 | **144** | −15 |

- 同一次脚本、同一设置下在副本预览测得：左 1,132 / 右 1,223 / **差 91** / docH 11,662；线上复测右栏底读到 1,267（差 135）。两次差 44px 来自测量时 sticky 条移除/图片解码时序，**尚未能完全解释，标「未验证」**。
- 390（线上）：docH **12,797**（改前 13,074）；媒体区底 585（改前 495）；单列堆叠，右栏内容底 1,947；主商品 section 底 1,963；`scrollWidth 390 == innerWidth 390`。
- 白条分布（1440，≥40px）：改前 159/150/144/138/120/113/113/96/96/96；改后 **144/119/98/80/80/73/73/66**。96px 那一批（相邻 `.kb-sec`）全部降到 73–80 附近，符合 56+段落留白。
- 主商品 section 与下一区块：`section` 边界 gap 改前改后都是 **0**（证明白条不是 section margin），区块间内容条改前 150 → 改后 **58**。

### 8.3 写入与回读（REST 各自下载）

```
SOURCE(COPY) size=52673 checksum=d3e2dd23dbe934866ae77e03ac2b4608
PUSH err=[]
MAIN  size=53106 checksum=a3b74248c65215cb1e308954d33373a0 updated_at=2026-12-01T11:57:50-08:00
COPY  size=52673 checksum=d3e2dd23dbe934866ae77e03ac2b4608 updated_at=2026-12-01T11:57:27-08:00
SAME size=false checksum=false value=true
```

- `value=true`：两主题正文逐字节相同（52,974 字符，sha256 `c1c7d23b1c461fb2`，md5 = MAIN 的 checksum `a3b74248…`）。
- `size` 差 433 = Shopify 给 MAIN 自动加的注释头（此前 363 同一现象，已单独立节说明）。正文相同 → 渲染相同。
- 只写 `templates/product.1to1.json` 一个文件，未整本发布；MAIN 其它文件未动。

### 8.4 未达项（照实报）

1. **两栏底差 135px 仍高于 120 目标**（差 15px）。预览同设置 91。再收 15px 的旋钮：① `media_size` 已到 `large`，再高只能改列宽（会动栅格，未做）；② 信任条/30-day returns 两块的上边距各收 6px（约 −12px）；③ 走 CEO 说的 B-lite，把两块移成全宽一行。三条都没做，等指令。
2. 最大白条仍是 **144px（y≈8,587，评价区到下方深色 CTA 之间）**和 **119px（y≈8,205）**，来自区块内部元素间距，不在本次「区块 padding」范围内。
3. 390 的测量里没有「两栏」，其 88px 一批是同一个 `.kb-sec` 规则在手机上的残留（48→已改 24，仍有段落留白），未再压。

### 8.5 截图与数据

- 改前：`stores/tz10ag-fj/data/店铺/gmx-blank-2026-12-02/final-before-1440-p1..p4.png`（1440×3000/3000/3000/2634）
- 改后（线上）：`final-live-1440-p1..p4.png`（1440×3000/3000/3000/2634）、`final-live-390-p1..p5.png`（390×3000 ×4 + 797）
- 数据：`final-geometry.json`、`live-final-geometry.json`、`gaps-live.json`、`gaps-preview.json`、`main.after-spacing.json`、`copy.after-spacing.json`、`final-copy.json`
- 脚本：`.tools/_gm-final.cjs`、`.tools/_gm-final2.cjs`、`.tools/_gm-final3.cjs`、`.tools/_gm-media-size.cjs`、`.tools/_gm-gap-after.cjs`、`.tools/_gm-live-final.cjs`、`.tools/_gm-body-diff.cjs`、`.tools/_gm-pdp-structure.cjs`、`.tools/_gm-sec-css.cjs`

---

## 9. 第三刀口收尾（CEO 2026-12-02 04:00 派工）

只改 `templates/product.1to1.json` 一个文件，未整本发布。两轮写入，全部锚点命中 1 次才写。

### 9.1 改了什么（元素 / 样式 / 改前→改后 / 为什么）

| # | 元素 | 样式 | 改前 → 改后 | 为什么 |
|---|---|---|---|---|
| 1 | 信任条容器 `.gmx-trust` | `margin-top` | `16px` → `6px` | CEO 刀口①：把右栏整块压低 10px，缩小两栏底差；不动栅格、不移 DOM |
| 2 | `30-day returns` 外层 `div`（returnsBadge 末尾） | 内联 `margin` | `10px 0 2px` → `1px 0 2px` | 同上，再压 9px（CEO 允许「各收 6px，不够再收 2–3px」） |
| 3 | 深色 CTA 区块 `section.kb-sec`（评价区下那块） | 内联 `padding` | `padding-bottom:64px`（仅底） → `padding-top:16px;padding-bottom:16px` | 刀口③：144px 那条白条，主体就是这块的 64px 底内边距；补齐 16px 顶内边距，避免上方留白叠进来 |
| 4 | 买 2 件块 `.gmx-bundle` | `margin` / `padding-top` | `18px 0 6px` / `16px` → `10px 0 6px` / `10px` | 刀口①：右栏还差 20px 才能进 120，从买 2 件块的上下留白取，不动内容与字号 |
| 5 | 买 2 件每一行 `.gmx-bundle-item` | `padding` | `10px 0` → `6px 0`（2 行共 −16px） | 同上 |
| 6 | 买 2 件合计行 `.gmx-bundle-total` | `padding` / `margin` | `12px 14px` / `12px 0` → `10px 12px` / `8px 0` | 同上 |
| 7 | 买 2 件提示行 `.gmx-bundle-hint` | `margin-bottom` | `10px` → `6px` | 同上 |
| 8 | 深色 CTA 卡片 `#kb .kb-cta` | `padding` | `40px 32px` → `28px 32px` | 刀口③：收完区块 64px 底内边距后，剩余 107px 那条还差 11px，从卡片自身内边距取 12px |

全部 8 处都是**单一属性的数值替换**，没有合并、没有「整段间距一刀切」，也没有动字号/颜色/价格/折扣/划线价/变体逻辑/文案/图片/栅格列宽/DOM 顺序。

### 9.2 结果（1440，线上正式页，CEO 测法：先滚到页尾→回顶→等 800ms→`getBoundingClientRect().bottom + scrollY`）

| 指标 | 改前 | round2（第 1–3 处） | round3（第 4–8 处） |
|---|---|---|---|
| 左栏底 | 1,132 | 1,132 | **1,132** |
| 右栏底 | 1,269 | 1,269 | **1,187** |
| 两栏底差 | 137 | 137 | **55**（目标 ≤120 ✅） |
| 144px 那条 | 144（y≈10,387） | **96**（y=10,327） | 消失（已并入 96 以内） |
| 119px 那条 | 119（y≈10,005） | 107（y=9,993） | **95**（y=9,899） |
| 页面高度 | 13,534 | 13,474 | **13,368** |

- 写入回读（REST 各自下载）：round2 `size=52688 / checksum=5de404406a6a9a321b1306d414505699 / updated_at=2026-12-01T12:02:28-08:00`；round3 `size=52685 / checksum=0e0f7b31b0edde9a29ce7820e6926e52 / updated_at=2026-12-01T12:03:41-08:00`。MAIN 其它文件未动，未整本发布。
- 改后截图：`stores/tz10ag-fj/data/店铺/gmx-blank-2026-12-02/brightmas-smart-balc-round3-after-1440-00000.png` ~ `-12000.png`（8 段，1440×1500×7 + 1440×1368）。
- 剩下的最大白条：98px（y=7,534，`p.kb-p` → 下一节 `p.kb-eye`）。比 96 目标高 2px，**没有动**——它不在 CEO 圈出的两条里，再收就要改无关于空白的段落边距，等指令。

### 9.3 预览 91 与线上 135 那 44px 差：查到了

同一测法、同一次脚本，逐块对比线上与副本（`live-vs-preview-blocks.json`）：

| 块 | 线上高 | 副本高 | 差 |
|---|---|---|---|
| 标题 / 价格行 / 变体选择 / 数量 | 58 / 44 / 82 / 77 | 58 / 44 / 82 / 77 | 0 |
| 加购那一块 | **50** | **94** | **+44** |
| 买 2 件块 | 351 | 389 | +38（round3 只进了 MAIN，副本还是旧 CSS，正常） |

加购块差 44px 的原因：**副本页多渲染了一个 44px 高的 `Buy it now` 按钮**（`div.shopify-payment-button` → `shopify-accelerated-checkout` → `button.shopify-payment-button__button`），线上这页没有这个按钮。已核对 `config/settings_data.json` 与 `sections/main-product.liquid` 两主题 checksum 完全相同（`4a8a72903f35ccb4f47ea22abb8415f5` / `39ac021430d2e75c8b6dbd5e36aee8a3`），模板正文也逐字节相同 → **差异不在这些文件里，底层触发条件未查明，照实写「未解释」**，不猜。可确定的是：那 44px 只存在于预览环境，线上没有这个按钮。

### 9.4 主图 1:1 → 2:3 cover 裁切：7 张逐张结论

容器 2:3、图方图 → 左右各裁 **16.65%**（1254px 图每边裁 209px），对比图见 `imgs/crop-check-img1..7.jpg`（左＝原图+红线裁切位，右＝裁后效果）。

| 图 | 内容 | 标签/文字被切 | 商品本体被切 |
|---|---|---|---|
| 1 | 客厅场景 + 包装盒 + 遥控 | 左：包装盒左缘、底部「APP CONTROLLED」被切成「P CONTROLLED」；右：「EASY SETUP」切一半 | 否（灯串铺满背景，两端本就不在画面内） |
| 2 | 3×3 场景九宫格 | 左右两列标签被切：`CHRISTMAS CLASSICS→IAS CLASSICS`、`FESTIVE MESSAGES→MESSAGES` | 否（每格灯串都在框内，但格子本身被裁） |
| 3 | BEFORE / AFTER 对比 | 左 `BEFORE→EFORE`、右 `AFTER`/`A brighter home` 切掉 | 否 |
| 4 | 阳台女主人生活图 | 左侧人物（半个身子）切掉 | 否（灯串左右都超出画面，本来就看不到两端） |
| 5 | 阳台特写（圣诞绿脸） | 左侧部分灯串与树切掉 | 否 |
| 6 | 包装盒 + 卷灯 + 配件平铺 | 左：盒侧图标列「nside」、说明书左缘切掉 | 否（卷灯与线材完整） |
| 7 | 2×2 功能拼图 | 左 `GLOMYX→LOMYX`、`Stunning Light Displays→unning…`；右列文字切掉 | 否 |

**结论：7 张都没有切到灯串两端或挂环**（这 7 张都不是「整条产品白底图」，没有把两端/挂环拍成主体）。**但 6 张把图上印的营销文字/标签切了一半**，出来是「LOMYX」「EFORE」「nning」这种半截字，观感比裁商品更糟。这一条请在定 2:3 之前让董事长看：`crop-check-img1/3/6/7.jpg` 最直观。

### 9.5 本轮脚本与数据

- 脚本：`.tools/_gm-round2.cjs`、`.tools/_gm-round3.cjs`（数值替换 + REST PUT + 回读）、`.tools/_gm-gap-elems.cjs`（CEO 测法 + 白条元素归属）、`.tools/_gm-right-probe.cjs`、`.tools/_gm-live-vs-preview.cjs`、`.tools/_gm-atc-44.cjs`、`.tools/_gm-buyitnow-why.cjs`、`.tools/_gm-img-download.cjs`、`.tools/_gm-crop-analysis.py`。
- 数据：`tpl.before-round2.json`、`tpl.after-round2.json`、`tpl.after-round3.json`、`right-col-probe.json`、`live-vs-preview-blocks.json`、`atc-44px.json`、`why-buyitnow.json`、`imgs/images-list.json`、`imgs/crop-analysis.json`。

### 9.6 风险与未达成

1. 主图现在是 **2:3 cover**，按 9.4 的结论会把 6 张图上的营销文字切成半截——这是线上现状，改回 1:1 会回到两栏底差 137 的老问题，两条都要董事长拍板（我未擅自改回）。
2. 98px 那条白条比目标高 2px，未动。
3. 1440 全页高度在多次采样间有 ±60px 波动（懒加载图片参与布局），两栏底这两个数在最近三次采样里稳定（左 1,132 / 右 1,187）。

---

## 10. 回退主图裁切 + 对照表乱码（CEO 2026-12-02 04:10 派工）

两次写 MAIN 同一文件 `templates/product.1to1.json`，中间没跑任何写脚本，也没整本发布。

### 10.1 主图 2:3 → 1:1（回退）

| 项 | 改前 | 改后 |
|---|---|---|
| `_product-medias.image_ratio` | `portrait` | **`adapt_image`** |
| `media_size` | `large` | `large`（未动） |
| `desktop_media_layout` | `thumbnail_bottom` | `thumbnail_bottom`（未动） |
| 主图渲染尺寸 | 658×987（2:3） | **658×658（1:1）** |
| 整页高（1440） | 13,368 | 13,960 |
| 左栏底 | 1,132 | **936** |
| 右栏底 | 1,187 | 1,185 |
| 两栏底差 | 55 | **249** |

- 三值回读（REST）：`size 52,685 → 52,688`、`checksum 0e0f7b31b0edde9a29ce7820e6926e52 → baf4fb187527c9f3b1186acab87e154f`、`updated_at 2026-12-01T12:09:34-08:00`。
- 截图：`stores/tz10ag-fj/data/店铺/gmx-blank-2026-12-02/revert11-1440-p1.png`（1,049,786 字节）。
- 说明：底差变大是必然的——1:1 主图比 2:3 矮 329px，左栏自然更短；这是「页面干净优先」的代价，底下要不要补内容由 CEO/董事长定。

### 10.2 对照表「Custom Designs」那格：真因是数据坏了，不是字体缺字形

- 线上那格的实际字节是 **两个 U+FFFD（�）**，即文件里存的就已经是替换字符，任何字体都只会画成方框/问号。所以「换字体/换字符」都修不了，只能替换成结构化图形。
- 源页 kavloxel 同一格本来是 **`✓`**（DOM 原文：`<td>✓</td>`），不是星形。按「能照源页就照源页」，这次统一用**内联 SVG 勾**（15×15，`stroke="currentColor"`、圆头），形状与颜色跟相邻 √ 行一致，且不依赖字体。
- 同时把整张表另外 4 个 `<td>✓</td>` 也换成同一个 SVG（保证 5 行视觉与基线一致；√ 本身能渲染，但按 CEO 新硬规矩「模板里符号一律 SVG」一起换）。
- 三值回读：`size 52,688 → 54,170`、`checksum baf4fb18… → 9b073b0b7d6a92a8506f83bc7a958056`、`updated_at 2026-12-01T12:11:37-08:00`；回读 `U+FFFD=0 / class="kb-ck"=5`。
- 线上复核：表格 5 行 Our Product 列各 `svg=1`；截图 `glyph-fixed-table-1440.png`（1440×641），5 个勾整齐一致。

### 10.3 全 Glomyx 1:1 模板符号扫描（只读，`.tools/_gm-glyph-scan.cjs` → `glyph-scan.json`）

| 模板 | 文件里出现的符号 | 线上实测 | 处理 |
|---|---|---|---|
| `product.1to1.json`（brightmas） | `��`(U+FFFD×2，损坏)、`✓`×4、`✨`×3、`★`×30、`🛠️`、`🎄🎁`、`↑` | **`��` 渲染成两个方框**；`✓`/`✨`/`★`/`🛠️` 都正常（已逐处截图 `glyph-g-*.png`） | 5 个表格符号格改 SVG；其余能渲染的未动 |
| `product.1to1-curtain.json` | 无 | — | 无 |
| `product.1to1-glow.json` | 无 | — | 无 |
| `product.1to1-proj.json` | 无 | — | 无 |
| `product.1to1-xmas.json` | 无 | — | 无 |
| `product.1to1-motor.json` | `→`×2（在 CSS 注释里） | 注释不渲染 | 未动 |
| `product.1to1-cam.json` | `✉️`×1（客服卡） | 属 emoji 字体，按同族 `✨/🛠️` 表现推断可渲染（**未逐格截图，标「未验证」**） | 未动 |

另：模板里还有 3 个 HTML 实体 `&#9201;`(⏳)、`&#127760;`(🌐)、`&#128274;`(🔒)，都在信任条上，属 emoji 族，与已验证正常的 `✨/🛠️` 同族；本次未动，若董事长再看到方框就改 SVG。

### 10.4 源页主图比例 vs 我们 7 张图原始像素（只读，`.tools/_gm-ratio-readonly.cjs` → `src-vs-mine-ratio.json`）

- **源页 kavloxel 主图：渲染 860×857 → CSS 宽高比 1.0030，图片原始像素 1000×997（比例 1.0030），`object-fit: fill`，外层容器 1200×1104。**
- **结论：源页主图本身就是方的（≈1:1），不是竖图。** 我们 7 张图也都是方图 → **不需要重出图**，2:3 是我们自己加的裁切，已回退。
- 我们 7 张图原始像素（Admin API `products/15521516421208/images.json`）：1) 1254×1254、2) 1254×1254、3) 1254×1254、4) 1024×1024、5) 1254×1254、6) 1536×1536、7) 1254×1254（全部 1.0000）。
- 所以「两栏底差」只能靠版面解决（加内容 / B-lite 移信任条 / 收间距），不靠改图。

### 10.5 本轮脚本

`.tools/_gm-revert11.cjs`（回退 + 回读 + 量测 + 截图）、`.tools/_gm-glyph-scan.cjs`（全模板符号扫描 + 源页单元格）、`.tools/_gm-glyph-shot.cjs`（逐处符号截图 + 单元格原始字节）、`.tools/_gm-glyph-fix.cjs`（U+FFFD → SVG，含数量断言：损坏处必须=1、`<td>✓</td>` 必须=4，否则整批中止）、`.tools/_gm-ratio-readonly.cjs`（源页比例 + 7 张图原始像素）。

## 11. 4 处留白收源页值 + 副本试搬信任条（CEO 2026-12-02 04:22 派工）

### 11.1 第一步：MAIN 189172285528 上线（间距照源页）

只改 `templates/product.1to1.json` 一个文件：在 `sections['main-product'].blocks.group_product_rjwCiM.blocks.custom_liquid_priceLine.settings.liquid` 头部加 1 个 scoped `<style>`（锚点 `<style>[data-type="_product-price"]{display:none!important}`，hits=1），4 条声明都挂在 `#MainContent .hdt-group-product-block` 下：

| 目标 | 元素 | 改前 | 改后 | 依据 |
|---|---|---|---|---|
| 标题→价格 | `.hdt-product__title` | 20px | **10px** | 源页 10px |
| 加购→Buy Together | `.hdt-product-info__item.hdt-product__buy-button` | 30px | **10px** | 源页 10px |
| Buy Together→信任条 | `.gmx-bundle` | 30px | **10px** | 源页 10px |
| 信任条→30-day returns | `.gmx-trust` | 30px | **10px** | 源页同组 10px |

标题那条必须带 `!important`：主题 `theme.css` 里有 `.hdt-product-info__list > .hdt-product__title{margin-bottom:2rem!important}`（2rem = 20px），不带就盖不住。第一次 PUT 未带 → 线上仍 20px，补 `!important` 后才变 10px。

回读三值：size **54,170 → 54,514** / checksum `9b073b0b7d6a92a8506f83bc7a958056` → **`b39705eb2729a3c0835d8e2521c2c71f`** / updated_at **2026-12-01T12:25:49-08:00**；回读 4 条声明全在。

线上实测（1440，`.tools/_gm-measure.cjs` 连测 3 次同值）：

| 指标 | 改前（回退那轮基线） | 改后 |
|---|---|---|
| 左栏底 | 936 | 936 |
| 右栏底 | 1,241 | **1,169** |
| 两栏底差 | 305 | **233**（CEO 目标 ~235 ✅） |
| docH | 13,960 / 14,044（多轮不同） | **14,044**（×3 同值） |
| computed mb（title/buy/bundle/trust） | 20/30/30/30 | **10/10/10/10** |

注：同一脚本刚 PUT 完立刻测量会拿到未加载完的页面（docH 11,562），已弃用；抓到的 HTML 已含新规则，但页面缓存要等一会儿才生效。

### 11.2 第二步：副本 189225238616 试搬信任条（未发布、未推 MAIN）

改 3 个文件：

1. `templates/product.1to1.json`：先同步成 MAIN 内容（副本原本停在 11:57 那版 52,673 字节），再把 `custom_liquid_trustRows`（517 字符）与 `custom_liquid_returnsBadge`（258 字符）两段 liquid **原样**写进 section 设置 `media_extra_html`，并从右栏 `blocks` 与 `block_order` 里删掉这两个 block。
2. `sections/main-product.liquid`：schema 新增 `{"type": "html", "id": "media_extra_html", "label": "Under media HTML"}`。**html 类型不能写 `"default": ""`**，否则 Shopify 报 `Invalid schema: setting with id="media_extra_html" default can't be blank`（第一次 PUT 就卡在这）。
3. `blocks/_product-medias.liquid`：在根 `div.hdt-product-media-wrapps` 内、`</div>` 之前加 `{%- if section.settings.media_extra_html != blank -%}<div class="hdt-media-extra">{{ section.settings.media_extra_html }}</div>{%- endif -%}`，并加 `.hdt-media-extra .gmx-trust{margin-bottom:10px}`（纯间距，与它在右栏时的 10px 一致，不动字）。

回读三值：TPL **52,673 → 54,126** `e5308b4af2d37311d89f8a3926c1d826`；SECTION **10,628 → 10,705** `b60ceff45849555a0f42ced75d34ed1f`；BLOCK **24,578 → 24,796** `d1b62e3e59e3bf07656e5d49faf23b3e`。

预览实测（1440，`?preview_theme_id=189225238616&variant=68123671887960`）：

| 指标 | 值 |
|---|---|
| 信任条位置 | 左栏 `.hdt-media-extra`，t=942，**h=111**（与右栏同为 111 → **不换行**） |
| 左栏底 | **1,094** |
| 右栏底 | **1,009** |
| 底差 | **−85**（左比右高 85，绝对值 ≤120 ✅） |
| docH | 13,967（×3 同值） |
| 右栏 `.hdt-product-info__list .gmx-trust` | **0 个**（已删干净） |

预览链接：https://glomyx.com/products/brightmas-smart-balcony-lights?preview_theme_id=189225238616&variant=68123671887960
截图：`stores/tz10ag-fj/data/店铺/gmx-blank-2026-12-02/copy-trustmove-1440-p1.png`（1440×1500，已去 cookie 层与 sticky 加购条）

### 11.3 未解决 / 待定

- docH 在同一页面多次加载间会浮动 13,958–14,044（疑似懒加载图片），不影响两栏数字；对外只报两栏。
- 搬上 MAIN 要同样改 3 个文件（模板 + 2 个 Liquid 文件），属结构改动，需 CEO + 董事长批准。
- 左栏信任条距缩略图只有 6px（块自带 margin-top:6px），若嫌挤可加 6–12px，属纯间距。

### 11.4 本轮脚本

`.tools/_gm-gap-owner.cjs`、`.tools/_gm-tpl-dump.cjs`、`.tools/_gm-tpl-nested.cjs`、`.tools/_gm-gap4.cjs`、`.tools/_gm-title-probe.cjs`、`.tools/_gm-measure.cjs`、`.tools/_gm-copy-inspect.cjs`、`.tools/_gm-block-inspect.cjs`、`.tools/_gm-copymove.cjs`、`.tools/_gm-copystyle.cjs`、`.tools/_gm-variant.cjs`
### 11.5 副本二次试搬：A 版（只搬信任条）vs B 版（只搬 30-day returns）

CEO 2026-12-02 04:34 追加：目标是两栏差落在 ±60 以内；只搬三行信任条、30-day returns 留右栏；若还偏左高就反过来试；左栏内容与缩略图间距 6px → 16px，单列。

| 版本 | 左栏内容底 | 左栏容器底 | 右栏底 | 内容底差 | 容器底差 | docH | 左栏搬过去那块的高度 |
|---|---|---|---|---|---|---|---|
| **A：只搬信任条**（最终留在副本） | **1,063** | 1,073 | 1,048 | **15** | 25 | 13,946 | 111（三行，未换行） |
| B：只搬 30-day returns | 981 | 1,140 | 1,130 | **149** | −10 | 14,013 | 29（单行胶囊） |

**为什么 B 的「容器底差 −10」不可信**：`.hdt-product-media-wrapps` 是栅格单元，行高由较高的右栏撑开，左栏容器会被拉伸到行高，于是「容器底」量出来是 1,140，而左栏真正有内容的地方只到 981 —— 左边留了 149px 白（截图 `copy-B-returns-1440-p1.png` 里「30-day returns」下面那一大块）。所以判两栏齐不齐要看**内容底**，不是容器底。

- A 版右栏块顺序：标题 → 价格 → 免运提示 → 变体 → 数量 → 库存 → 加购 → Buy Together → 30-day returns，相邻间距 10px，**连续、无悬空空隙**。
- 左栏内容距缩略图：**16px**（`extra.t 952` − `media 底 936`；实现是 `.hdt-media-extra{margin-top:16px}` 与信任条自带 6px 折叠取 max=16），改前 6px。
- 副本最终状态：A 版（TPL 54,338 / `e08bdbbc96c80a1944d80c966e96b3db`；BLK 24,829 / `53f8ccacedf3b9d580cfd17ca29561c6`）。
- 预览：https://glomyx.com/products/brightmas-smart-balcony-lights?preview_theme_id=189225238616&variant=68123671887960
- 截图：`copy-A-trust-1440-p1.png`、`copy-B-returns-1440-p1.png`