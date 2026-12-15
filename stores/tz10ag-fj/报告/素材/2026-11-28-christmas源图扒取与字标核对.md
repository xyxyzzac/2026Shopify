# christmas 品源图扒取 + 字标核对（2026-11-28 · 素材）

CEO 8 小时作战派单（2026-11-28 06:45）：`glomyx.com/products/christmas` 按源站 `bdzuml.com/products/christmas` 1:1 复刻，图走 Files CDN，带 `bdzuml` 字标的整幅重绘成 GLOMYX，禁擦补；第一批 08:30、全量 11:00。

## 0. 一句话结论

- 源站商品页 1 张页头 logo + **9 张画廊图 + 6 张描述图**，全部扒到本地并出成品包（15 张，29.3 MB）。
- **只有 1 张带他店字标**：描述区那张仓库清仓图（`sasdfsafddf.png`，双 BDZUML 招牌）。已用 2026-11-28 已过 CEO 验收的 A 图（整幅重绘 GLOMYX）直接顶替，**本批 0 新花钱**。
- 页头 logo（`20a8f6c0…png` / `logo-.png`，同一文件 sha16 `b5987bc6e4f54e25`）是**店铺 logo，不是商品图**，我方页头已有自家 GLOMYX，不搬。
- **收盘状态：0 张需要再上传**。CEO 定「交运营上传」后，运营用 8×8 感知哈希逐张比对（`stores/tz10ag-fj/data/ops-8h/christmas-ahash.json`）：`gallery-01…09` 与商品现有 9 张媒体的距离是 **0 ×8 张 + 1 ×1 张**（`gallery-02`），次优匹配全部 22–28，即「同一张图，CDN 重编码过」；正文 6 张里 5 张已在描述（4 张内容图 + 仓库 A 图），客服位用 Emma+Lucas 并排图。我复核了这份 JSON 的 9 条 `galleryMap`，与我的成品文件一一对应。
- 本包（15 张 + manifest）现在是**留档与对照**，不再是上传队列；未改商品、未动描述。

## 1. 抓取记录

| 项 | 值 |
|---|---|
| 源页 | `https://bdzuml.com/products/christmas`（HTTP 200，674,311 B，落地到 `stores/tz10ag-fj/data/店铺/christmas-2026-11-28/src.html`） |
| 源站商品 id | `16077322722890481741543705` |
| 源站标题 | `Custom LED Car Display`（`<title>` 为 `Custom LED Car Display – bdzuml`） |
| 我方页 | `https://glomyx.com/products/christmas`（本次抓取 HTTP 429，被限流；图件不依赖它，见 §5 待办） |
| 图床 | `https://img-va.myshopline.com/image/store/1789023882548/<文件名>`（原尺寸无后缀 URL） |

抓取口径：先取页面 HTML，用 `https://img-va.myshopline.com/...<name>.png`（去 `?w/h` 参数）取原尺寸；17 个唯一 URL 全部 200，尺寸与下方清单一致，无一张 404。

## 2. 结构定位（行号/偏移都可复核）

| 区域 | HTML 位置 | 张数 |
|---|---|---|
| 页头 logo | `src.html` 偏移 408,653（`logo-.png`）与 409,564（`20a8f6c0…png`），class `header__logo-image`，alt `bdzuml` | 1（两处同一文件） |
| 画廊（product media） | 偏移 473,807–479,484，class `media-gallery__image` / `media-gallery__thumbnail-image` | 9 |
| 描述区（body） | 偏移 572,582–596,990 | 6 |

## 3. 分类清单（15 张商品图）

画廊 9 张（`slot=gallery`，顺序＝源站顺序）：

| 我方文件 | 源文件 | 尺寸 | 字节 | 内容 | 字标 |
|---|---|---|---|---|---|
| `deliver/gallery-01.png` | `ChatGPT-2026-10-5-23-39-43.png` | 1254×1254 | 2,300,709 | 主图：PROGRAMMABLE LED SIGN 三卖点（APP CONTROL / CUSTOM TEXT / FESTIVE ANIMATIONS） | 无 |
| `deliver/gallery-02.png` | `ChatGPT-Image-Sep-29-2026-03-44-46-PM.png` | 1254×1254 | 2,013,529 | 灯牌 + 手机 APP + Type-C 线 | 无 |
| `deliver/gallery-03.png` | `ChatGPT-Image-Sep-29-2026-03-44-52-PM.png` | 1254×1254 | 1,654,400 | Phone APP Control + DIY 动画 | 无 |
| `deliver/gallery-04.png` | `ChatGPT-Image-Sep-29-2026-03-44-58-PM.png` | 1254×1254 | 2,153,918 | MERRY CHRISTMAS 实拍氛围 | 无 |
| `deliver/gallery-05.png` | `ChatGPT-Image-Sep-29-2026-03-45-05-PM.png` | 1254×1254 | 2,299,009 | DIY 文字/动画六宫格 | 无 |
| `deliver/gallery-06.png` | `ChatGPT-Image-Sep-29-2026-09-42-45-PM.png` | 1254×1254 | 2,097,687 | Bright & Clear LED Display + 安装四步 | 无 |
| `deliver/gallery-07.png` | `ChatGPT-Image-Sep-29-2026-03-45-23-PM.png` | 1254×1254 | 1,935,132 | IP66 防水 + Type-C 充电口 | 无 |
| `deliver/gallery-08.png` | `ChatGPT-Image-Sep-28-2026-10-41-05-PM.png` | 1254×1254 | 2,293,707 | Make Your Car Stand Out（车后窗场景） | 无 |
| `deliver/gallery-09.png` | `ChatGPT-Image-Sep-29-2026-01-37-39-AM.png` | 1254×1254 | 1,546,615 | We Ship Worldwide（25 面国旗） | 无 |

描述区 6 张（`slot=description`，顺序＝源站在页面里出现的顺序）：

| 我方文件 | 源文件 | 尺寸 | 字节 | 内容 | 字标 |
|---|---|---|---|---|---|
| `deliver/body-01.png` | `557008819a60462f8a3c5fcd6ffaff91.png` | 1254×1254 | 2,515,562 | 男顾客 + Jeep 车后窗 LED（点赞） | 无 |
| `deliver/body-02.png` | `66e516f229ee4c8caa2184395d94795b.png` | 1254×1254 | 2,204,825 | 女顾客 + Volvo 车后窗 | 无 |
| `deliver/body-03.png` | `72b7175ed83a4e4e8734022769762e95.png` | 1254×1254 | 2,288,414 | 男顾客指 + Toyota 车后窗 | 无 |
| `deliver/body-04.png` | `ea55ca52ae2a4f16a0745cb0db3f23dd.png` | 1536×1024 | 2,016,181 | 夜景车内视角看前车 LED | 无 |
| `deliver/body-05.jpg` | `sasdfsafddf.png` | 2048×2048 | 1,277,383 | 仓库清仓（原图双 BDZUML 招牌） | **有 → 已换 A 图** |
| `deliver/body-06.png` | `Codex-2026-9-15-16-05-59.png` | 1254×1254 | 2,162,563 | 女客服 Emma（黑西装 + 头戴耳麦） | 无 |

清单机读版：`stores/tz10ag-fj/素材/产出/christmas-2026-11-28/deliver-manifest.json`（含 `source_url`、`slot`、尺寸、字节、处理动作）。

## 4. 字标核对（人工目检，本机无 OCR）

口径与 `2026-11-28-LOGO重绘.md` 一致：本机 `tesseract`/`pytesseract`/`easyocr`/`rapidocr` 全部没有，`cv2`/`dlib`/`mediapipe` 也没有，所以下面是**人工目检**，不是机器命中数。

- 17 张原图全部下到本地 `raw/`，先出两张带编号的对照图（`contact-01-09.jpg`、`contact-10-17.jpg`，3×3 每格 500px），逐格看；对 3 张设备特写再放大 2 倍看细节（`zoom-suspect.jpg`：03 灯牌右端标签、03 灯牌左端接口区、07 安装步骤图）。
- **命中他店字标只有 1 张**：描述区 `body-05`（仓库图）双招牌 BDZUML。
- 02 / 17 是页头 logo（`header__logo-image`，alt `bdzuml`，800×300 白底黑字斜体），**不是商品图**，不进商品位。
- 画廊 9 张 + 描述图 5 张：LED 灯牌本体、手机 APP 界面、Type-C 接口、安装四步图上的英文都是**功能说明文字**（`4K`/`IP66`/`Type-C`/`APP CONTROL` 这类），没有 BDZUML 字样，也没有任何店铺名/水印。
- 残留风险如实报：`body-01`/`02`/`03` 里能看见 Jeep / Volvo / Toyota 的**车标**（源站原图本来就有，属第三方车厂标识，不是我们品牌）；这 3 张按「照搬源站」保留，未做任何擦改。要处理需董事长另说。

## 5. 上传与换图（结论：0 张需上传）

- 15 张成品在 `stores/tz10ag-fj/素材/产出/christmas-2026-11-28/deliver/`，命名已按槽位固定（`gallery-01…09`、`body-01…06`），`body-05` 是 A 图（JPG，其余 PNG）。
- CEO 裁定「交运营上传」（我不写店，今天单写入线是运营）。运营执行后的回读：
  - **画廊 9 张已在商品媒体里**：`christmas-ahash.json` 逐张 8×8 感知哈希，距离 `0`×8 + `1`×1（`gallery-02`），次优匹配 22–28；商品媒体 9 张、首图 `ChatGPT-2026-10-5-23-39-43.png?v=1794037049`（1254×1254）。再传只会变成 18 张重复图。
  - **正文 6 张里 5 张已在描述**（4 张内容图 + 仓库 A 图，cdn 链接 7 条 / 8,735 字符）；客服位用 Emma+Lucas 并排图，我的 `body-06` 单张不采用。
- 所以本批**一张都不用上传**，`deliver/` + manifest 转为留档与逐张对照；我未改商品、未动描述。
- 我方页本轮直连 429 已由 Admin 回读覆盖（媒体 9 / 首图 / 描述链接数三组数据在手），不再等前台抓取。

## 6. 未解决

| # | 事项 | 级别 |
|---|---|---|
| 1 | ~~Files 上传未做~~ → 已收盘：0 张需上传（感知哈希证据在 §5） | ✅ |
| 2 | 我方 christmas 页前台 429，已由运营 Admin 回读补上（媒体 9 / 首图 / 描述 7 链接） | ✅ |
| 3 | `body-01/02/03` 车标（Jeep/Volvo/Toyota）与源站一致，是否处理待董事长 | 🟡 |
| 4 | 页头 logo 不进商品位，确认我方页头已是 GLOMYX（属运营/CEO 域，我只报） | 🟡 |
