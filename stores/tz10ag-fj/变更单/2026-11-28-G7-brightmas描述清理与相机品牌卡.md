# G7 · brightmas 描述外链清理 + 相机品牌卡追加 执行记录

- 日期：2026-11-28
- 授权：CEO m00666（相机卡追加为第 4、5 张；brightmas 描述 7 张热链全清；21 个 bdzuml 文件名商品记 P2 不动）
- 执行人：运营｜店铺 tz10ag-fj.myshopify.com
- 状态：**已执行并回读**，未发布（主题未动，两品走已发布的 `1to1` 模板）

## 1. 逐项结果

| 项 | 改前 | 改后 |
|---|---|---|
| brightmas 描述外链 | 7 张 `img-va.myshopline.com` | **0**；全部 `cdn.shopify.com` |
| brightmas 描述 `bdzuml` 文本 | 0 | 0（图内 bdzuml 招牌图已换掉） |
| 相机画廊 | 3 张 | **5 张**（颜色图 1–3 不动，品牌卡 4–5） |
| 相机 `myshopline` / `bdzuml` | 0 / 0 | 0 / 0 |
| brightmas 主图文件名 | `test-brightmas-pos1-orig.png` | `brightmas-smart-balcony-lights-main_4f170bcd….jpg`（同字节重传） |
| brightmas alt 空缺 | 4 张空 + 3 张仅 `GLOMYX` | 主图与 M2–M4 已写实描述；M6/M7 仍为 `GLOMYX`（见 §4） |

## 2. brightmas 描述 7 张逐张处置

| # | 原图 | 画面判定 | 处置 |
|---|---|---|---|
| 1 | `blobid0.webp` 352×332 | 情侣阳台自拍 + 圣诞老人灯帘，无他店字标 | 搬到 Files：`brightmas-desc-img-01.webp` |
| 2 | `blobid1.webp` 334×316 | 女子自拍，**右下角烧入社媒「分享」图标**（截图来源痕迹） | 删，补我方 `b2-brightmas-smart-balcony-lights-pos3.png` |
| 3 | `blobid2.webp` 332×308 | 小孩 + 金毛看阳台灯，无字标 | 搬到 Files：`brightmas-desc-img-03.webp` |
| 4 | `blobid3.webp` 1000×1000 | 九宫格图案墙 + `100s OF DESIGNS` 横幅 + App `Create Your Own` | 搬到 Files：`brightmas-desc-img-04.webp` |
| 5 | `blobid4.webp` 1000×1000 | **Grinch 形象**（第三方 IP） | 删，补我方 `b2-brightmas-smart-balcony-lights-pos4.png` |
| 6 | `sasdfsafddf.png` 2048×2048 | **`BDZUML` 招牌仓库图** + FURNITURE/OUTDOOR，与本品无关 | 删，补我方 `brightmas-balcony-cozy-v3.png` |
| 7 | `Codex-2026-9-15-16-05-59.png` 1254×1254 | AI 客服女性戴耳机（虚构客服形象，无第三方字标） | 搬到 Files：`brightmas-desc-img-07.png` |

- `productUpdate` userErrors=`[]`，7 处各命中 1 次，`total_swapped=7`
- 描述 HTML：16,841 → 16,879 字符；sha `71595f0fe634…` → `346754569812…`
- 回读：`desc_imgs=7`、`myshopline=0`、`bdzuml=0`

## 3. 相机品牌卡（追加，不动三色图）

- `productCreateMedia` userErrors=`[]` → 新 media `47398539001944`（白卡）、`47398539034712`（暗卡）
- `productReorderMedia` → 位序 4、5，userErrors=`[]`
- 回读 5 张：M1 black / M2 pink / M3 white / **M4 glomyx-camera-whitecard**（alt=`GLOMYX wordmark card on a white background`）/ **M5 glomyx-camera-darkcard**（alt=`GLOMYX wordmark card on a dark background`）
- 三张颜色图 alt 未动、变体绑定未动

## 4. brightmas 主图换名 + alt 补齐

- 主图同字节（549,776 B）重传为 `brightmas-smart-balcony-lights-main.png`，`productCreateMedia` → `productReorderMedia` 至位序 1 → `productDeleteMedia` 旧 id `47382251339864`；旧文件仍在 Files，可回滚
- alt：主图、M2（九宫格图案墙）、M3（before/after）、M4（阳台夕阳 + 圣诞火车）已写；M5 空、M6/M7 仍是 `GLOMYX`——这三张等 §5 的决定一起处理

## 5. 待决定（都属删除/替换媒体，未授权不动）

1. **brightmas 画廊 M5 = Grinch 形象**（`ChatGPT-Image-Sep-23-2026-11-44-42-PM-1254x.webp`），现仍在售商品画廊第 5 位，风险级别与描述里那张相同。建议：删，补我方 GLOMYX 图。
2. **brightmas 画廊 M2 九宫格里有一格是 Olaf（冰雪奇缘）**，同属第三方卡通 IP。建议：整张换版或局部重出。
3. **M6/M7 alt 只有 `GLOMYX`**，无描述价值，建议按实拍改写。

## 6. 回滚

- brightmas 描述：改前 JSON `stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/g7-brightmas-before.json`（含完整 `descriptionHtml`）
- 相机：删掉新增两支 media id 即可回到 3 张
- brightmas 主图：旧 media id `47382251339864` 对应文件仍在 Files（`test-brightmas-pos1-orig.png`），可重新加回并置位 1
