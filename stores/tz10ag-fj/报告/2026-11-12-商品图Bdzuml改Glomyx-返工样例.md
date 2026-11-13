# 商品图 Bdzuml→Glomyx 返工 · 最难样例（3 张，待确认后再批量）· 2026-11-12

> 背景：第一批因“最显眼的大 logo 未改 + OCR 假阴性”被判不合格。本文件为 **返工样例**，只做 3 张最难类型，未批量、未上传。
> 方法：**放弃 OCR 校验**，逐张打开原图目检；坐标用带坐标网格的放大裁图人工确定（见 samples/grid-*.png）。

## 样例文件（放大 before/after + 全图 before/after）

| # | 类型 | 放大对照（可看清字） | 全图对照 |
|---|---|---|---|
| 1 | 彩色霓虹大字 + 包装盒印刷 + 手机 App 彩色字 + 小标签（共 4 处） | samples/zoom-sample-glowlume-pos1.png | samples/compare-full-sample-glowlume-pos1.png |
| 2 | 包装盒大面积印刷 BDZUML（1 处） | samples/zoom-sample-jdm.png | samples/compare-full-sample-jdm.png |
| 3 | 手机 App 内衬线字（深绿渐变背景，1 处） | samples/zoom-sample-brightmas-pos4.png | samples/compare-full-sample-brightmas-pos4.png |

## 逐张说明（Bdzuml 出现位置 + 处理方式）

### 1. glowlume-lights__pos1__53522699845720（最难）

按目检共 **4 处** Bdzuml：
1. **左上彩色霓虹大字（最大最显眼）**：原为粉/橙/黄/绿/蓝/紫渐变霓虹字。处理：按列采样周围背景修补文字区 → 用 PIL 生成 6 色水平渐变 **Glomyx**（Arial Bold，带轻微 glow）。**背景为窗框/窗帘复杂背景，修补后窗框局部被平滑覆盖**，请重点看此处是否接受；若不接受建议按“整块移除”或整张舍弃。
2. 包装盒正面印刷字（白）：黑盒区域 flat fill → 白色 Glomyx。
3. 手机 App 内彩色字：深色屏背景列采样修补 → **实心白 Glomyx**（彩色渐变在 50px 高度下会糊，改为实心白更清晰）；树形图标保留。
4. 黑色控制器小标签（白）：flat fill → 白色 Glomyx。

### 2. jdm-advent-calendar__pos1__53522603114584

按目检共 **1 处**：黑色包装盒正面大面积白色 BDZUML。处理：列采样修补盒面（比平涂黑块自然，无矩形接缝）→ 白色 Glomyx。

### 3. brightmas-smart-balcony-lights__pos4__53522715246680

按目检共 **1 处**：手机 App 顶部衬线字 Bdzuml（深绿渐变背景）。处理：列采样修补 → 奶油白 Glomyx。修补边缘可能仍有轻微色带，请放大看是否接受。

## 坐标记录

- samples/sample-records.json：每张图的每个位置（中文描述 + box 坐标 + 字号）
- samples/grid-*.png：人工定位用的坐标网格原图

## 请老板确认（三选一，按每张/每处）

A. 修补效果可接受 → 按此策略批量剩余 25 张；
B. 背景修补不干净 → 按“整块移除”（保留背景，不留 Bdzuml）；
C. 包装盒/实物上的字无法自然修补 → **整张舍弃**（不能带 Bdzuml 上架）。

确认后我再批量；批量时会逐张人工目检并在报告里写“几处 Bdzuml、分别怎么处理”。