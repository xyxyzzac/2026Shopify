# 商品图商标替换 Bdzuml → Glomyx（第一阶段：只出图，未上传）· 2026-11-12

> 执行：glowmyx-ops · 范围：备份中 28 张原图（带 Bdzuml 字标）→ 只改品牌字样，其他像素不动
> 产出目录：stores/tz10ag-fj/data/images/rebrand-2026-11-12/
> **未上传店铺**；未裁切、未改尺寸、未重新生成图片；原图仍在备份目录

## 0. 一页结论

| 项 | 结果 |
|---|---|
| 处理张数 | **28 / 28** 张原图全部输出 |
| 输出命名 | 原文件名 + `-glomyx` + 原扩展名（如 xxx__pos1__123-glomyx.png） |
| 修补点总数 | **50 处** Bdzuml/BDZUML 字样（含同一张图多个 logo） |
| 字标替换方式 | 取四周背景中位色/局部 median 修补文字区域 → 按原字号/位置用 **Arial Bold** 渲染 **Glomyx**（不重新生成、不裁切） |
| 对照图 | contactsheet.png（1530 × 22232，28 行 before/after 并排）；另附 contactsheet-part1/2 便于分段查看；after-grid.png 为 28 张 after 缩略总览 |
| 坐标 JSON | patch-records.json（每张图每个修补框 x0,y0,x1,y1 + font_size + text_color + bg_color + 原 OCR 词） |
| 残留检查 | 对 28 张输出重新 OCR：**Bdzuml 字样命中 0**（glowlume pos1 单张复验也为 0） |

## 1. 每张图修补了什么（patch 数）

| # | 原图文件 | 修补点 | 说明 |
|---|---|---|---|
| 1 | bdzuml-app-controlled-led-christmas-curtain-lights__pos1__53522692178008.png | 2 | BDZUML / BDZUML |
| 2 | bdzuml-e2-84-a2-christmas-light__pos1__53522708037720.png | 1 | Bdzuml |
| 3 | bdzuml-e2-84-a2-christmas-light__pos2__53522708070488.png | 2 | BdzumI / Bdzuml |
| 4 | bdzuml-e2-84-a2-christmas-light__pos3__53522708103256.png | 2 | Bdzuml / Bdzuml |
| 5 | bdzuml-e2-84-a2-smart-animated-christmas-balcony-lights__pos1__53522707251288.png | 3 | Bdzu / BdzumI / BdzumI |
| 6 | bdzuml-e2-84-a2-smart-animated-christmas-balcony-lights__pos3__53522707316824.png | 1 | Bdzuml |
| 7 | bdzuml-e2-84-a2-smart-animated-christmas-balcony-lights__pos4__53522707349592.png | 1 | Bdzuml |
| 8 | brightmas-smart-balcony-lights__pos1__53522715148376.png | 2 | BdzumD / Bdzu |
| 9 | brightmas-smart-balcony-lights__pos3__53522715213912.png | 2 | Bdzuml / Bdzuml |
| 10 | brightmas-smart-balcony-lights__pos4__53522715246680.png | 1 | Bdzuml |
| 11 | console__pos1__53522595315800.png | 2 | BDZUML / BDZUML |
| 12 | diy-led-pixel-curtain-lights__pos1__53522712821848.png | 1 | BdzumI |
| 13 | festilume-e2-84-a2-smart-animated-christmas-balcony-lights__pos1__53522630180952.png | 3 | Bdzu / BdzumI / BdzumI |
| 14 | festilume-e2-84-a2-smart-animated-christmas-balcony-lights__pos3__53522630246488.png | 1 | Bdzuml |
| 15 | festilume-e2-84-a2-smart-animated-christmas-balcony-lights__pos4__53522630279256.png | 1 | Bdzuml |
| 16 | glowlume-lights__pos1__53522699845720.png | 3 | Bdzuml / Bdzuml / Bdzumi |
| 17 | glowlume-lights__pos2__53522699878488.png | 5 | Bdzuml / Bdzuml / dzumr / Bdzuml / Bdzuml |
| 18 | glowlume-lights__pos3__53522699911256.png | 3 | dzuml / Bdzuml / Bdzuml |
| 19 | glowlume-lights__pos5__53522699976792.png | 2 | Bdzumr / Bdzum1 |
| 20 | jdm-advent-calendar__pos1__53522603114584.png | 1 | BDZUML |
| 21 | larex-electric-baby-swing-with-mesh-seat-1729731650716799878__pos1__53522767413336.png | 1 | BDZUML |
| 22 | larex-electric-baby-swing-with-mesh-seat-1729731650716799878__pos3__53522767478872.png | 1 | BDZUML |
| 23 | larex-electric-baby-swing-with-mesh-seat-1729731650716799878__pos8__53522767642712.png | 1 | BDZUML |
| 24 | ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos1__53522681987160.png | 1 | BDZUML |
| 25 | ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos7__53522682183768.png | 2 | BDZUML / BDZUML |
| 26 | smart-animated-christmas-balcony-lights-1__pos1__53522680905816.png | 3 | Bdzu / BdzumI / BdzumI |
| 27 | smart-animated-christmas-balcony-lights-1__pos3__53522680971352.png | 1 | Bdzuml |
| 28 | smart-animated-christmas-balcony-lights-1__pos4__53522681004120.png | 1 | Bdzuml |

## 2. 需人工复核的图（复杂背景/彩色字标）

以下 3 张做了人工坐标校正与局部修补，建议老板/设计复核（其余为黑底白字/浅底深字标准场景，自动修补效果较稳定）：

1. **glowlume-lights__pos1__53522699845720.png** — 包装盒上彩色 Bdzuml（含树形图标）+ 手机屏内彩色小 logo；彩色 logo 区域用局部 median 修补后渲染 Glomyx，背景为深色但有彩色灯光，边缘可能有轻微痕迹；手机屏内小 logo 同样处理。
2. **ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos1__53522681987160.png** — 黑色圆角标签内 BDZUML，标签背景均匀，已统一填充后渲染 Glomyx；建议复核字号/位置。
3. **ninja-fireside360-outdoor-heater-fire-pit-top-cover__pos7__53522682183768.png** — 两张火焰图各一处 BDZUML，处理同上。

## 3. 处理规则（可返工依据）

- 原图来自 `data/images/backup-2026-11-10/deleted-images/`（28 张，SHA256 见原 manifest）
- 修补框：优先用 OCR 词框 + 文字颜色/背景中位色；对彩色/低对比/OCR 不准的 5 处使用人工坐标（见 §2 与 patch-records.json 的 box）
- 背景：白字黑底取黑色局部中位/median 修补；浅底深字取浅色中位；修补区域边缘做 1–2px 高斯羽化；未改其他文字、价格、装饰、产品本体
- 字体：Arial Bold（`C:\Windows\Fonts\arialbd.ttf`），按原字框高度匹配字号；文字颜色取原文字主色或按背景对比取白/黑
- 未重新生成图片、未裁切、未改尺寸；输出为原扩展名（png/jpg/webp）

## 4. 文件清单

- 28 张输出：`data/images/rebrand-2026-11-12/*-glomyx.(png|jpg|webp)`（合计约 56.4 MB）
- 对照图：`contactsheet.png`（1530×22232，26 MB）、`contactsheet-part1.png` / `contactsheet-part2.png`（各约半）、`after-grid.png`（28 张 after 缩略）
- 坐标记录：`patch-records.json`（28 条，每张含 patches[]：word/box/font_size/text_color/bg_color）
- 处理过程脚本（可复跑）：`data/task46-*.py`、OCR 数据 `ocr-boxes-all.json`、`ocr-after.json`

## 5. 未做 / 待确认

- **未上传店铺**：等老板看对照图确认后再上传（上传需另开任务）；
- 若老板要求字标字体更接近原品牌（非 Arial Bold），可改字体重跑；
- 若某张图需重新处理，按 patch-records.json 的框坐标 + 原图即可精确返工。