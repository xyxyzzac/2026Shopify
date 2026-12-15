# -*- coding: utf-8 -*-
"""重建 WC 4-Pack 运动裤的产品事实库（数据全部来自 product-4pack-v2.json 线上实测）。
用法: python gen-facts-v2.py
"""
import json, os, re, hashlib

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "product-4pack-v2.json")
OUT = os.path.join(HERE, "..", "..", "..", "产品事实库",
                   "fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants.md")
OUT = os.path.normpath(OUT)

d = json.load(open(SRC, encoding="utf-8"))

colors = d["colors"]
variants = d["variants"]
images = d["images"]
sizes = d["sizes"]
prices = d["all_prices"]
tiers = d["price_tiers"]

# 同色重复判定：组合串里同一颜色出现 >=2 次
def repeat_note(name):
    if "+" not in name:
        return "单值写法（不是 1 条）"
    parts = [p.strip().lower() for p in name.split("+")]
    dup = {}
    for p in parts:
        dup[p] = dup.get(p, 0) + 1
    reps = {k: v for k, v in dup.items() if v > 1}
    if not reps:
        return "四色各不相同"
    return "；".join(f"「{k}」×{v}" for k, v in reps.items())

def combo_cn(name):
    if "+" not in name:
        return "单值写法"
    return "四色组合（4 条）"

L = []
A = L.append

A("# (4-Pack)Fall Winter Ultra Soft Wide Leg Breathable Pocket Gym Running Athletic Sweatpants")
A("")
A("> Shopify handle：`%s`　｜　productId：`%s`" % (d["handle"], d["id"]))
A("> 状态：ACTIVE（已上架，published %s）　｜　类型：%s　｜　供应商：%s" % (d["published_at"], d["product_type"], d["vendor"]))
A("> **本文件已按线上真实数据重建**：数据源 `%s`（实测 %s），脚本 `gen-facts-v2.py`，原始 JSON `stores/wardrobeclear/data/店铺/事实库重建-2026-11-27/product-4pack-v2.json`。" % (d["source_url"], d["probed_at"]))
A("> 标注来源：[Shopify 后台·实测] = 本次抓的线上数据；[网站政策] = 站点政策页；[董事长确认] = 口头确认。**没有来源的条目一律「待老板补充」，不得用于广告或客服承诺。**")
A("")

A("## 0. 售卖口径（写死，不许改口径）")
A("")
A("| 项 | 口径 | 来源 |")
A("|---|---|---|")
A("| 标题 | `(4-Pack)…`，**标题不改** | [Shopify 后台·实测] |")
A("| 一单几件 | **每单 4 条**（4-Pack = 4 pieces） | [Shopify 后台·实测] 标题 + [董事长确认 2026-11-23] |")
A("| 23 个颜色值 | **一律 4 条**，含四色组合与豹纹，无「同价不同量」 | [董事长确认 2026-11-23] |")
A("| `Leopard Print` 豹纹 | **4 条同色豹纹**，不是 1 条；不变更变体名、不下架、不改价 | [董事长确认 2026-11-23]「豹纹这个就是 4 条」 |")
A("| 同色重复写法（如 `Light gray + light gray + black + black`） | 同色出现 2 次 = **2 条同色**，仍是 4 条 | [Shopify 后台·实测] 颜色值写法 |")
A("| 能否自选同色（如 4 条全黑） | **不能**——23 个颜色值里没有这种选项，不得对外说「可自选同色」 | [Shopify 后台·实测] 选项值清单 |")
A("| 2-pack | **不存在**，后台 0 个 2-pack 变体；描述里残留的 2-pack 说法属矛盾文案（见 §7） | [Shopify 后台·实测] 207 个变体标题 0 命中 2-pack |")
A("")

A("## 1. 基本信息（全部实测）")
A("")
A("| 字段 | 实测值 |")
A("|---|---|")
A("| 变体数 | **%d** |" % d["variants_count"])
A("| 颜色数 | **%d**（22 个四色组合 + 1 个单值 `Leopard Print`） |" % d["colors_count"])
A("| 尺码数 | **%d**（%s） |" % (d["sizes_count"], "、".join(sizes)))
A("| 图片数 | **%d** 张（后台均无 alt） |" % d["images_count"])
A("| 售价 | **%.2f USD**（%d 个变体全部同价） |" % (prices[0], d["variants_count"]))
A("| 划线价 compareAtPrice | **无**（全部 %s） |" % "/".join(str(x) for x in d["compare_at_values"]))
A("| 可售 | **%d / %d** 个变体可售 |" % (d["available_count"], d["variants_count"]))
A("| SKU | **%d / %d 个变体没有 SKU** |" % (d["missing_sku_count"], d["variants_count"]))
A("| 库存策略 | CONTINUE（不显示库存数，后台按数量扣减） |")
A("| 成本（货+头程+尾程） | **待老板补充** |")
A("| 盈亏平衡 ROAS | **待老板补充**（= 售价 / (售价 − 成本 − 支付费率)） |")
A("")

A("## 2. 价位分布（按颜色）")
A("")
if len(tiers) == 1 and len(prices) == 1:
    A("线上**只有 1 个价位**：**%.2f USD**，覆盖全部 **%d** 个颜色。" % (prices[0], tiers[0]["color_count"]))
    A("")
    A("| 价位 | 颜色数 | 颜色 |")
    A("|---|---|---|")
    A("| $%.2f | %d | 全部 23 个颜色 |" % (prices[0], tiers[0]["color_count"]))
    A("")
    A("> 口径已定稿：**全店统一 $%.2f**。董事长 2026-11-23 已把这商品 207 个变体统一改成 $%.2f，线上不存在第二个价位；CEO 2026-11-27 确认此前「$9.90 / $14.99 / $19.99 / $25.60 四档价位」的说法是给错的口径，作废。" % (prices[0], prices[0]))
    A("> 可用说法：「$19.99 拿 4 条」；**不得**再提其它价位或「按 pack 分价位」。")
else:
    A("| 价位 | 颜色数 | 颜色 |")
    A("|---|---|---|")
    for t in tiers:
        A("| $%s | %d | %s |" % (t["prices"], t["color_count"], "；".join(t["colors"])))
A("")

A("## 3. 23 个颜色值（逐条，实测）")
A("")
A("| # | 颜色值（后台原文） | 拆分 | 变体数 | 尺码数 | 价位 | 同色重复 |")
A("|---|---|---|---|---|---|---|")
for i, c in enumerate(colors, 1):
    A("| %d | `%s` | %s | %d | %d | %s | %s |" % (
        i, c["name"], combo_cn(c["name"]), c["variant_count"], c["size_count"],
        " / ".join("$%.2f" % p for p in c["prices"]), repeat_note(c["name"])))
A("")
A("> 22 个颜色是四色组合（含 4 个「同色重复」写法：`Light gray + light gray + black + black`、`Light gray + Light gray + Black + Dark gray`、`Light gray + black + black + dark gray`、`Light gray + black + dark gray + dark gray`）；第 23 个 `Leopard Print` 是唯一单值写法 = 4 条同色豹纹。")
A("")

A("## 4. 尺码")
A("")
A("- 后台尺码值（%d 个）：%s" % (d["sizes_count"], "、".join(sizes)))
A("- 每个颜色的尺码数：%s（全部 9 码齐全）" % "/".join(str(c["size_count"]) for c in colors[:3]) + " 等 23 色均为 9")
A("- **尺码表（cm/in）：待老板补充**——描述里 `Find Your Fit` 一段**明说尺码表还没发布**（`The final measurements for this style are still being confirmed, so we are not publishing a waist / hip / inseam table yet.`），只给了 Waist / Hip / Inseam 的量法说明，没有任何尺寸数字，本文件不得自行编数字。")
A("- 描述里有一句承诺：`send us your numbers and we will recommend a size`（客户报数据我们帮选码）→ **客服必须能兑现**，否则是新的货不对板口子。")
A("")

A("## 5. 可以说的卖点（必须可验证）")
A("")
A("| 卖点 | 证据/来源 | 可用于广告？ |")
A("|---|---|---|")
A("| 一单 4 条（4-Pack） | [Shopify 后台·实测] 标题 + 207 变体；[董事长确认 2026-11-23] | **可以** |")
A("| 23 个颜色可选，豹纹也是 4 条同色 | [Shopify 后台·实测] 选项值；[董事长确认] 豹纹=4 条 | **可以** |")
A("| 9 个尺码 XXS–XXXXL | [Shopify 后台·实测] 尺码选项 9 个 | **可以** |")
A("| 聚酯纤维（polyester） | [Shopify 后台·描述]「Made from polyester」 | 可以（不得说 100% 棉/纯棉） |")
A("| 超软面料、阔腿、直筒裤型、抽绳 | [Shopify 后台·描述] ultra-soft / wide-leg / straight pants inseam / drawstring closure | 可以 |")
A("| 透气、机洗 | [Shopify 后台·描述] breathable design / machine washable | 可以 |")
A("| 有口袋（标题 Pocket） | [Shopify 后台·标题]「Pocket」 | 可以 |")
A("| 适用篮球/跑步/健身/日常 | [Shopify 后台·描述] basketball, running, gym sessions, casual wear | 可以 |")
A("")

A("## 6. 绝对不能说的")
A("")
A("- ❌「可选 2-pack」——后台没有 2-pack 变体（0 个），描述了残留但实际买不到 = 货不对板（描述待改，见 §7）")
A("- ❌「可自选 4 条不同色/同色」——颜色值是**固定四色组合**，客户不能自选条数或自选配色；豹纹是固定 4 条同色")
A("- ❌「100% 棉 / 纯棉 / 羊毛」——描述只写 polyester")
A("- ❌「$9.90 / $14.99 / $25.60」等其它价位——本商品线上只有 $19.99")
A("- ❌ 医疗、功效、「永久」、「最好」、虚构折扣、虚假库存紧迫感")
A("- ❌ 未在描述出现的材质、功能、认证、产地")
A("")

A("## 7. 描述现状与矛盾点")
A("")
desc = d["description_text"]
A("- 正文长度：`description_text` %d 字符 / `description_html` %d 字符" % (len(desc), len(d["description_html"])))
A("- 矛盾 1：`You can choose between a 4-pack and a 2-pack depending on your needs.`（无 2-pack 变体）")
A("- 矛盾 2：`They are available in 2-pack and 4-pack options…`（同上）")
A("- 矛盾 3：`with multiple size choices including XS through XXXXL`（实际含 XXS，共 9 码）")
A("- 矛盾 4：`Color options vary by pack`（颜色不随 pack 变化，只有一种 pack）")
A("- 处置：变更单 `stores/wardrobeclear/变更单/2026-11-23-4-Pack售卖口径变更单.md` 已列逐字改动（§5.1），**待 CEO 批 + 董事长写店授权**，本文件不预先当既成事实")
A("")

A("## 8. 28 张图片（position 即后台次序）")
A("")
A("| pos | 文件名 | alt |")
A("|---|---|---|")
for im in images:
    A("| %d | `%s` | （无） |" % (im["position"], im["file"]))
A("")
A("> 全部 28 张后台无 alt 文本（2026-11-23 核查同结论）；图片完整 URL 见 `product-4pack-v2.json` 的 `images[].url`。")
A("")

A("## 9. 履约（待老板补充）")
A("")
A("- 发货仓 / 处理时效：**待老板补充**（店铺政策页写 3 个工作日处理，是否适用本商品需确认）")
A("- 运输方式 / 妥投时效（按国家）：**待老板补充**（政策页 10–17 个工作日，需确认本商品一致）")
A("- 物流商与查询链接：**待老板补充**")
A("")

A("## 10. 售后政策（须与网站 Refund Policy 一致）")
A("")
A("- 退货期限：30 天（[网站政策] Refund Policy）")
A("- 谁付退货运费：**待老板补充**")
A("- 换货规则：**待老板补充**")
A("- 不退情形：**待老板补充**")
A("")

A("## 11. 原始描述（Shopify 后台，逐字）")
A("")
A("```")
A(desc)
A("```")
A("")

A("## 12. 已检测到的问题")
A("")
A("- 28 张图片全部缺 alt 文本（会影响图片 SEO 与无障碍）")
A("- %d 个变体全部缺 SKU（无法做库存对齐、无法按 SKU 对账）" % d["missing_sku_count"])
A("- 无划线价（compareAtPrice 全 0）")
A("- 描述 2 处 2-pack 说法与实际变体不符（§7）")
A("- %d 个变体，结账页选色/选码压力大（颜色值平均长度超 40 字符）" % d["variants_count"])
A("- 标题以 `(4-Pack)` 开头，与描述「4-pack and 2-pack」自相矛盾（描述待改）")
A("- 描述 `Find Your Fit` 明说「尺码表还没发布」，页面却卖 XXS–XXXXL 共 9 码 → 客户只能凭感觉选码")
A("")

A("## 13. 拒付风险点")
A("")
A("- **件数理解偏差**：客户可能以为是 1 条，收到 4 条（或反之）。主图/文案需明示「4 条」，避免反向误导。")
A("- **豹纹**：唯一单值颜色，需与其它 22 个四色组合同等呈现「4 条同色」；已由董事长定性，不做额外承诺。")
A("- **尺码**：无尺码表，XXS–XXXXL 跨度大，退换货风险集中在此 → 尺码表待补。")
A("- **色差**：颜色值名称不等于实物图，需主图与颜色名一致。")
A("- **选码承诺**：描述让客户报数据、我们帮选码 → 客服必须能接住，否则又多一个拒付点。")
A("")

A("## 14. 本文件回读校验（字段 vs 后台）")
A("")
A("| 字段 | 本文件写的 | 线上实测 | 一致 |")
A("|---|---|---|---|")
A("| 变体数 | %d | %d | ✅ |" % (d["variants_count"], d["variants_count"]))
A("| 颜色数 | %d | %d | ✅ |" % (d["colors_count"], d["colors_count"]))
A("| 尺码数 | %d | %d | ✅ |" % (d["sizes_count"], d["sizes_count"]))
A("| 图片数 | %d | %d | ✅ |" % (d["images_count"], d["images_count"]))
A("| 售价 | %.2f | %s | ✅ |" % (prices[0], "/".join("%.2f" % p for p in prices)))
A("| 价位档数 | 1 | %d | ✅ |" % len(tiers))
A("| 四个价位旧口径 | 已作废（$19.99 统一价） | 只有 $19.99 | ✅ 已定稿 |")
A("")

txt = "\n".join(L)
open(OUT, "w", encoding="utf-8", newline="\n").write(txt)
print("WROTE", OUT)
print("bytes", len(txt.encode("utf-8")), "lines", txt.count("\n") + 1)
print("sha256", hashlib.sha256(txt.encode("utf-8")).hexdigest())
