# 出图 prompt 模板 5 条（2026-11-22）

> 通道：直连 `https://api.easytec.ai/v1/images/generations`，模型 `cx/gpt-image-2.5-sunburst`，脚本 `gen-image.py`
> 单张 $0.027750（CEO 实测预扣价），`n=1`，`size` 必须显式传
> **当前状态：余额 $0.021568，一张都跑不动。脚本已就绪，等充值。**

## 0. 五条模板共用的硬规则（先读这段，再抄 prompt）

| # | 规则 | 为什么 |
|---|---|---|
| R1 | **商品主图位一律不用 AI 图** | CEO 口径：AI 会自己编纽扣数/走线/口袋位置，客户收到货不对就是拒付。主图只能用实拍或原后台图 |
| R2 | **广告素材仍冻结** | 本次冻结只放开「出图 + 图库整理」。要用于投放，需 CEO 另行放行 |
| R3 | **画面里不许出现任何文字/数字/logo** | 模型写字必错；文字一律用 Pillow 后期叠，字体和文案我们自己控 |
| R4 | **不许画事实库里没有的细节** | 纽扣数量、口袋、内衬、羊毛、拉链品牌——事实库没写的，图也不许出现。图也是承诺 |
| R5 | **一个 prompt 只出一张，同一款的不同角度不要拼套** | 同款两次生成版型/领口会变，「一款 5 张」拼不成一套 |
| R6 | **人不露五官** | 统一裁在下巴以下或背影/手部，避免 AI 换脸感和同款不同人 |
| R7 | **不做「成套」拼图** | 三款 SKU 的变体名是颜色组合、标题不写件数（件数未确认）→ 多件叠放会暗示 pack，是拒付高发点 |

每条的固定尾巴（**照抄，别删**）：

```
commercial e-commerce product photography, ultra sharp detail, no text, no watermark,
no logo, no person, no hands
```

（场景类如需要人，把 `no person, no hands` 换成 `model cropped below the chin, face not visible`。）

---

## T1 白底主图（占位 / 内部预览）

**能用来**：新品还没实拍时给运营配图、给我自己看版型、做详情页里的辅助小图。
**不能用来**：商品主图位（R1）、投放素材（R2）、任何「所见即所得」的位置。
**参数**：`--size 1024x1024`

```
Single garment, {ITEM} in {COLOR}, centered, front view, laid flat and fully visible head-to-hem,
pure white seamless background, even soft studio lighting from top-left, subtle natural shadow
under the garment, no mannequin, no props, symmetrical framing with generous margin on all sides,
{MATERIAL_CUE}, commercial e-commerce product photography, ultra sharp detail, no text,
no watermark, no logo, no person, no hands
```

- `{ITEM}` 用事实库标题里的单品名（polo collar sweater / hoodie / t-shirt / sweatpants），不要加 pack、不要加「4 件」。
- `{COLOR}` 用事实库 `:14` 变体里的颜色名，一次只写一个颜色。
- `{MATERIAL_CUE}` 只能写事实库 `:46` 出现过的：`corduroy texture`（P1）、`cotton blend, 280g weight, structured hood`（P2）、`washed vintage cotton`（P3）。**P1 不许写 wool/lamb wool**（材质字段空白，见待确认 G2）。

**翻车点**：AI 常把 polo 领画成翻领开衫、把帽衫抽绳画成两条以上。出图后对一遍事实库 `:46` 的原始描述，多一件配饰就废。

---

## T2 场景（详情页 / 社媒草图）

**能用来**：详情页中段的「穿着场景」、社媒草图、给投放做初筛概念。
**不能用来**：主图位、广告投放成品（R2）、任何暗示功能效果的场景（不做「防风实测」「防水泼水」这类画面，事实库没这些结论）。
**参数**：`--size 1536x1024`

```
Lifestyle scene, {ITEM} worn by a model cropped below the chin with face not visible, {SCENE},
{SEASON_LIGHT}, shot on 50mm at f/2.0, natural unposed stance, garment occupies the frame center,
background slightly out of focus, no text, no logo, no watermark
```

- `{SCENE}` 按季节写：`autumn city street with warm afternoon light`（P1）、`minimal indoor apartment, morning window light`（P2）、`spring park path`（P3）。场景本身不承诺任何功能。
- 同一款的场景图要连拍感：固定 `50mm f/2.0` + 固定场景描述，只换机位。换场景=换一套风格。

**翻车点**：AI 爱给衣服加事实库没有的元素（口袋、抽绳、内搭）。出现就重出，别后期修——修出来的走线也不是真的。

---

## T3 细节特写（面料质感示意）

**能用来**：详情页里讲「面料手感」的辅助图，配合事实库原文案一起用。
**不能用来**：证明工艺（走线密度、包边、五金），也不能单独当卖点图——AI 编的工艺细节就是虚假宣传。
**参数**：`--size 1536x1024`

```
Extreme close-up macro of {FABRIC_TEXTURE}, fabric filling the frame, raking side light to reveal
surface texture and weave, shallow depth of field, neutral color grading, no stitching emphasis,
no buttons, no hardware, no text, no watermark, no logo, no person, no hands
```

- `{FABRIC_TEXTURE}` 只允许：`corduroy wale texture`（P1 `:46` corduroy）、`knit cotton blend fabric`（P2 `:46` 50/50 棉涤）、`washed vintage cotton jersey`（P3 `:46` 100% cotton）。

**翻车点**：`no stitching emphasis` 是我故意加的——不写这句，AI 必然给你放一段漂亮但不存在的高密度走线，图上出现「工艺承诺」。

---

## T4 款式对比（颜色 / 同款横向）

**能用来**：详情页色卡区、客服发图说明「同一款不同颜色」。
**不能用来**：暗示成套（R7）、做「买三件更划算」这类促销画面。
**参数**：`--size 1536x1024`

```
Three separate single garments of the same {ITEM}, shown side by side as three independent flat lays
with clear empty white space between them, colors: {COLOR_A}, {COLOR_B}, {COLOR_C}, each garment
fully visible and not overlapping, identical lighting and scale, pure white background,
commercial e-commerce product photography, ultra sharp detail, no text, no watermark, no logo,
no person, no hands
```

- 必须写 `not overlapping` + `empty white space between them`：这是防「三件叠放=一套」的关键，之前 `p3-tee-colorway-set.png` 就是叠放，我已在 QC 里判它不能进商品页。
- 一次最多 3 色；颜色名全部来自事实库 `:14`。

**翻车点**：AI 会把三件画成三套不同版型（袖长、领口全不一样）。这款模板只当「颜色示意」，不当「同款证明」。

---

## T5 尺码示意（只对事实库有 cm 表的款可用）

**能用来**：详情页尺码区底图，上面后期叠我们自己的 cm 表。
**不能用来**：事实库没有尺码表的款（P1/P2 目前只有 S–XXL 字母码，**没有 cm 数据**，见待确认 G7）；也不能让模型自己画数字刻度。
**参数**：`--size 1024x1024`

```
Flat lay of a single {ITEM} in {COLOR} on pure white background, top-down view, garment laid
symmetrically and fully flattened, arms and hem extended, no measuring tape, no ruler,
no numbers, no text, generous margin on all four sides, even diffuse lighting,
commercial e-commerce product photography, ultra sharp detail, no watermark, no logo, no person
```

- 底图只做「平铺正视图」，**所有尺寸线和数字后期用 Pillow 叠**（`no measuring tape, no ruler, no numbers` 三句是护城河）。
- 目前只有 P3 允许配尺寸图：事实库 `5-packoversized-unisex-vintage-heavyweight-cotton-t-shirts-2196492748344.md:46` 有 Shoulder/Bust/Length/Sleeve 的 cm 表。P1、P2 等 G7 补 cm 表后再用。

---

## 出图后必做的三件事（每次都做，别省）

1. **尺寸核对**：脚本日志已有 `dim=`；返回尺寸≠请求尺寸时日志打 `WARN`。再用 Pillow 复核一遍。
2. **文字/logo 扫描**：这张图有没有字、有没有假 logo。有 → 废，不修。
3. **事实库对照**：把图对着事实库 `:46` 的原始描述看 30 秒——多出来的口袋、纽扣、内衬、羊毛，一个都不能留。

## 成本

| 用途 | 数量 | 花费 |
|---|---|---|
| 5 条模板各出 1 张样张 | 5 | $0.139 |
| 单款 5 张角度（不推荐，R5） | 5 | $0.139 |
| 两店首轮 35 SKU × 5 张 | 175 | $4.86 |
| 含返工 30% | 228 | $6.33 |

CEO 建议充 $20（≈721 张），够两店首轮 + 返工 + Glomyx 补图。
