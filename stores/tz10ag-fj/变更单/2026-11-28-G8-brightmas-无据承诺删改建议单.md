# G8 · brightmas 无据承诺删改建议单（只建议，未改）

- 日期：2026-11-28
- 对象：`gid://shopify/Product/15521516421208`（`glomyx-smart-balcony-lights` / handle `brightmas-smart-balcony-lights`）
- 依据：CEO m00724「这两句如果没有可验证来源，出删改建议单（不直接改）」
- 本单**未对店铺做任何写操作**，只列出位置与改法，等 CEO 决定后另行执行变更单。

## 1. 问题

句子：`100s OF DESIGNS`、`NEW ANIMATIONS ADDED REGULARLY`

可验证来源核查结果：

| 检查项 | 结果 |
|---|---|
| 供应商规格页 / 说明书 | **不存在**（本品只有描述文案与图，无原始资料） |
| 后台 descriptionHtml 正文 | 有 `100s of Designs`、`More than basic designs`（文案自称） |
| App 内实际图案数量 | 无法读取（我们不是 App 开发者，无后台账号） |
| 动画更新节奏 | 无任何公告/更新日志可查 |
| 逻辑矛盾 | `100s of Designs` 若成立，App 内需 ≥100 套图案；现有截图（M2 九宫格、M7 App 六格）都只展示个位数 |

结论：**两句均无可验证来源**，属「无法兑现的数量与更新承诺」。

## 2. 出现位置（3 处，全部在售）

| # | 位置 | 具体 | 现状 |
|---|---|---|---|
| L1 | 商品图 M2（位序 2） | 底部绿色横幅：`100s OF DESIGNS` / `NEW ANIMATIONS ADDED REGULARLY` | 在售，已写入 alt |
| L2 | 描述图 4（Files `brightmas-desc-img-04.webp`） | 同一底部横幅，同一画面 | 在售（描述正文内） |
| L3 | 描述正文 | `100s of Designs`、`More than basic designs`、`Hundreds of individually controlled LEDs` | 在售 |

## 3. 三个改法（请选一个）

### 方案 A（推荐）：改文案 + 换两张图，保留展示价值
1. 正文 L3 三处改写为不含量级承诺的表述：
   - `100s of Designs` → `A growing library of festive designs`
   - `More than basic designs` → `Animated designs, not just plain lights`
   - `Hundreds of individually controlled LEDs` → `Individually controlled LEDs`
2. L1/L2 两张带横幅的图，**裁掉底部横幅区**仍可作为图案展示图（横幅在最底部，裁掉不影响九宫格/图案墙主体），或重出一版去掉横幅的空镜。
3. 优点：既去掉无据承诺，又保住最强的一张「图案展示」图；缺点：要重出/重裁两张图。

### 方案 B：删图 + 改文案
1. 直接删 M2 与描述图 4（这两张是同一个横幅），正文按 A.1 改写。
2. 优点：一次清干净、零新素材；缺点：失去唯一一张「九宫格图案墙」，PDP 说服力下降，也少一个选色外的卖点图。

### 方案 C：不动，接受风险
- 保留两句，只在内部登记风险。
- 不推荐：与 M5（Grinch）/M2（Olaf）同一类「图里写了兑现不了的东西」，且 `100s` 是可被买家数出来的数量承诺，最容易变成「货不对板」客诉与拒付。

## 4. 同一批图里还有 4 处「只有图标、没有规格」的承诺（一并请 CEO 定）

这些不在本单必改范围，但属同一性质，建议一起定：

| 位置 | 图上写的 | 事实库状态 | 建议 |
|---|---|---|---|
| M1 主图 / M7 | `MUSIC SYNC` | `[待确认]`，正文无音乐任何描述 | 供应商确认后再留，否则删图标 |
| M7 | `Weather Resistant` / `Built to shine through rain, snow and cold winter nights` | `[待确认]`，全页无 IP 等级 | 若无 IP 等级，改 `Suitable for covered outdoor use` |
| M3 / M7 | `Timers & Schedules` | `[待确认]`，正文无定时 | 供应商确认遥控是否带定时 |
| M3 | `App & Remote Control` | 有图（遥控器 + App 截图） | 可留，但不写遥控距离/App 名称 |

## 5. 执行前提
- 本单只是建议，**不执行**。选定方案后我另出一张执行变更单（含 descriptionHtml 改前改后原文、media 删除/替换清单、alt 同步、回滚快照）。
- 若选 A 或 B，需同时更新 `stores/tz10ag-fj/产品事实库/brightmas-smart-balcony-lights.md` 的「绝对不能说的」清单与 alt CSV。

## 6. 执行记录（2026-11-28 02:55，CEO 定「A 只改正文三处，图一律不动」）

- 决定：走 **A 的文案部分**；两张图（M2 九宫格含 Olaf、M5 绿毛怪）**不裁不删不改**，横幅留在图上。
- 正文实际命中与替换（`productUpdate`，`userErrors=[]`）：
  | 旧文 | 新文 | 命中 |
  |---|---|---|
  | `100s of Designs` | `A growing library of festive designs` | 1 → 0 |
  | `More than basic lights`（原文是 lights，不是 designs） | `Animated designs, not just plain lights` | 1 → 0 |
  | `Hundreds of individually controlled LEDs` | `Individually controlled LEDs` | 1 → 0 |
- 回读：`descLen 17,495 → 17,521`，三处旧文残留全 0，`bdzuml=0`、`myshopline=0`。
- 回滚快照：`stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/g9-before-brightmas-desc.html`；改后留档 `g9-after-brightmas-desc.html`。
- 未做：图未裁、未删、未换；描述里问答段仍写着 `3 business days` 处理、`9–13 / 9–14 business days` 妥投、退款 `10 business days`——这三条与 shipping policy（10–17）和客服口径（up to 7）冲突，仍挂着等 CEO。
- ⚠️ 发现：本次读取时描述已被**他人改写**（图从 7 张变 8 张：`desc-img-1…6` + `emma-720.jpg`、`lucas-720.jpg` 客服形象图；FAQ 重写）。非本单所为，已在群里报备 CEO 核实责任人。
