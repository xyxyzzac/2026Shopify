# brightmas 1:1 复刻 · 第三版（空白 + 长度选择）2026-12-01

主题：`gmx-brightmas-1to1-2026-12-01` id **189225238616**，UNPUBLISHED，**未发布**。
模板：`templates/product.1to1.json` **49,116 → 50,525 字节**，`themeFilesUpsert userErrors []`，回读 `bundle identical true`、`sections 14`。

预览：https://glomyx.com/products/brightmas-smart-balcony-lights?variant=68123671887960&preview_theme_id=189225238616

## 1. 董事长反馈一：页面有大片空白

### 根因（实测，非推测）
主题给每个 section 加了 `margin-top:56px`，而源页各区块之间没有这个外边距。
我们复刻区一共 **12 个 section**：12 × 56 = **672px 纯白**。
空白扫描显示：相邻两节之间的空隙原为 **168px**（= 本节 56px 下 padding + 56px 外边距 + 下节 56px 上 padding），源页同类位置是 104–145px。

### 改了什么
在 `balcony-hero` 的 `<style>` 末尾加一条，只作用于复刻的 12 个 section，不动全站、不动 MAIN：

```css
/* OPS-1201: the theme adds 56px margin-top to every section; the source page has none of it.
   With 12 replica sections that is ~672px of pure white. */
[id*="__balcony-"]{margin-top:0!important}
```

各节内部的 56px 上下 padding 保持不动（这是复刻区块自己的留白，与源页同量级）。

### 改前 / 改后（同一预览主题，真实浏览器读 DOM）

| 指标 | 改前 | 改后 | 源页（kavloxel 同口径实测） |
|---|---|---|---|
| 1440 页高 | 15,759px | **14,416px** | 12,310px |
| 1440 空白总量（≥90px 的空隙合计） | 2,465px | **1,848px** | 1,775px |
| 1440 最大单点空白 | 247px | **191px** | 254px（在页脚） |
| 相邻节空隙（复刻区） | 168px | **112px** | 104–145px |
| 390 页高 | 15,708px | **15,247px** | 14,292px |
| 390 空白总量 | 1,931px | **983px** | 1,499px |
| 390 最大单点空白 | 198px | 194px | 166px |
| section 计算样式 margin-top | 56px | **0px** | 0px |

结论：1440 的空白总量已从「比源页多 690px」降到「与源页持平（1,848 vs 1,775，+4%）」；390 的空白总量比源页还少（983 vs 1,499）。

### 剩余比源页大的三处（未再强压，说明原因）
- 191px：评价区 → 深色 CTA。源页对应位置 145px。再压就要改区块自身 padding，会与复刻的区块版式冲突。
- 184px：清仓卡内部（"Choose the right size and plug type" 下方）。董事长 11-28 定「仓库图、FAQ、客服区保持原样」，未动。
- 158px：加购区 → THE MAGIC OF CHRISTMAS（改前 214px）。源页首屏区块紧贴，我们这边 main-product 区自带下 padding。

页高仍比源页高约 2,100px，原因不是空白，而是内容更多（FAQ 10 问 vs 源页 6 问；画廊 7 图 vs 源页 3 图；清仓卡整块）。

## 2. 董事长反馈二：「多买一件」框默认 1 Metres，客户以为只能买 1m

### 改了什么
把每行的 `<select>` 下拉框换成 **4 个平铺的长度按钮**（源页是下拉框，但董事长明确要求改成可见按钮），并加一行提示：

- 标题下新增提示行：`Choose a length for each item:`
- 每行 4 个按钮：`1m (S)` `2m (M)` `3m (L)` `4m (XL)`，结构 `role="radiogroup"` + `role="radio"` + `aria-checked`
- 选中态：黑底白字（`.gmx-opt.is-on`）
- 按钮尺寸实测 **66 × 32px**，两行并排（桌面 4 个一行，手机同样一行 4 个）
- 默认选中：**第一档 1m (S)**，与源页默认一致（改默认值会与源页不一致，董事长若要改默认到 2m 说一声）

### 价格联动（实测）
| 操作 | 第一行 | 第二行 | Total | 划线 | Save |
|---|---|---|---|---|---|
| 默认 | 1m (S) €20,99 | 1m (S) €20,99 | €41,99 | €59,98 | €17,99 |
| 点 4m (XL) / 2m (M) | 4m (XL) €20,99 | 2m (M) €20,99 | €41,99 | €59,98 | €17,99 |

四档同价（都 €29,99，划线 €99,00），所以切换长度行价不变，这是数据决定的，不是代码没联动。
切换后 `aria-checked=true` 落在新按钮上，加购提交的变体 id 同步为 `68391977091160`（4m）/ `68123671920728`（2m）。

⚠️ 仍存在的账目问题（等董事长一句话）：勾选框显示 €41,99（30% off），但店里没有对应自动折扣，结账实收 **€59,98**。要补一条只限本商品、买 2 件 30% off 的自动折扣才能对齐。

## 3. 证据文件（`stores/tz10ag-fj/data/店铺/gmx-1to1-balcony-2026-12-01/`）

| 文件 | 内容 |
|---|---|
| `template.copy.before-fix.json` / `template.copy.after-fix.json` | 改前 / 改后模板原文（49,116 / 50,525 字节） |
| `bundle.v1.liquid` / `bundle.v2.liquid` | 加购框改前（下拉）/ 改后（按钮）源码 |
| `verify-after2.json` | 1440/390 页高、空白总量、最大空白、section margin、按钮与价格联动实测 |
| `after2-gaps.json` | 改后逐个空隙的上下文（哪个元素到哪个元素） |
| `blank-v2-1440.json` / `blank-v2-390.json` | 改前空白扫描原始数据 |
| `source-blocks-1440.json` / `source-sections-1440.json` | 源页同口径测量 |
| `after2-1440-gap1.png` / `after2-1440-gap2.png` | 改后最大两处空白的截图 |
| `after2-bundle-1440.png` / `after2-bundle-390.png` | 加购框改后截图（桌面/手机） |
| `after2-390-top.png` / `after2-390-bundle-region.png` | 手机首屏、手机加购框 |
| `v2-1440-gap1.png` / `v2-1440-gap3.png` | 改前同一位置截图（对照用） |

## 4. 命令与输出
- `.tools/_brightmas-fix-1201b.cjs --apply` → `UPSERT userErrors [] [{"filename":"templates/product.1to1.json","size":"50525"}]`；`READBACK size 50525 | bundle identical true | hero spacing rule true | sections 14`
- `.tools/_brightmas-verify-after2.cjs` → `1440 docH 14416 totalBlank 1848 maxGap 191`、`section margin-top 0px`、`bundle rows 4 opts`、`390 docH 15247 totalBlank 983 scrollW 390 innerW 390`
- `.tools/_after-gaps.cjs` → 改后逐个空隙上下文（见 §1）
- `.tools/_blank-scan2.cjs`（改前）/ `.tools/_src-blocks.cjs`、`.tools/_src-sections.cjs`（源页）

## 5. 未解决（等董事长）
1. 30% 打包价没有对应自动折扣 → 结账实收 €59,98 ≠ 页面 €41,99。
2. EU/EEA 访客看不到划线价（平台 Omnibus 行为，后台数据 99.00 正常）。
3. 标题含「Buy 1, Get 1 Free」但没有 BOGO 折扣。
