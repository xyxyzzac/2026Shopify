# -*- coding: utf-8 -*-
"""重建 WC 4-Pack 运动裤的单商品事实库文件（2026-11-23 v2）。
数据来源：stores/wardrobeclear/data/店铺/口径核查-2026-11-23/product-4pack-full.json（前台 .js 实读，只读）
口径来源：董事长 2026-11-23 口头确认「豹纹这个就是 4 条」，CEO 转达。
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(HERE, "product-4pack-full.json"), encoding="utf-8"))
FACTS = os.path.abspath(os.path.join(HERE, "..", "..", "..", "产品事实库",
                                     "fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants.md"))

HANDLE = J["handle"]
price = J["prices"][0] / 100.0
total_variants = J["variants_count"]
colors = J["colors"]
sizes = J["options"][1]["values"] if len(J["options"]) > 1 else []
imgs = J["images"]
combo = [c for c in colors if c["combo"]]
single = [c for c in colors if not c["combo"]]
repeated = [c for c in colors if c.get("repeated")]
raw_desc = re.sub(r"<[^>]+>", " ", J["description"] or "")
raw_desc = re.sub(r"\s+", " ", raw_desc).strip()

L = []
L.append("# %s" % J["title"])
L.append("")
L.append("> Shopify handle: `%s`" % HANDLE)
L.append("> 商品 ID：`%s`　|　状态：ACTIVE　|　类型：%s　|　供应商：%s" % (J["id"], J["type"], J["vendor"]))
L.append("> 本文件 2026-11-23 **人工重建 v2**（原脚本版写「100 变体 / 12 色 / 图片无」已过期）。")
L.append("> 数据来源：前台 `wardrobeclear.com/products/<handle>.js` 实读 → `stores/wardrobeclear/data/店铺/口径核查-2026-11-23/product-4pack-full.json`。")
L.append("")
L.append("## 售卖口径（写死 · 唯一口径）")
L.append("")
L.append("- **`4-Pack` = 每单 4 条**，全店 **%d 个颜色值一律 4 条**，无一例外。" % len(colors))
L.append("- **`Leopard Print` = 4 条豹纹（同色四件）**，与其余 %d 个四色组合同价同量；它不是「1 条」，只是把 4 个同色省写成单值。" % len(combo))
L.append("- **本商品没有 2-pack**：%d 个变体里 `2-pack` 命中 0。任何文案、广告、客服话术都不许写「可选 2-pack / 2 件装 / 单件」。"
         % total_variants)
L.append("- **不许写「可自选同色 / 4 条任意拼」**：系统里没有这种选项，客户只能从现有 %d 个颜色值里选。" % len(colors))
L.append("- 证据：**董事长口头确认 2026-11-23**（CEO 转达原话「豹纹这个就是 4 条」）；结构依据见 "
         "`stores/wardrobeclear/变更单/2026-11-23-4-Pack售卖口径变更单.md` §2.2.1。")
L.append("")
L.append("## 基本信息")
L.append("- SKU / 变体：**%d 个变体**（%d 色 × %d 码），**%d 个全部缺 SKU**" % (total_variants, len(colors), len(sizes), J["variants_missing_sku"]))
L.append("- 售价：%.2f USD　划线价：无（compareAtPrice = 0）　可售：%d/%d" % (price, J["available"], total_variants))
L.append("- 单条折合：**$%.2f / 条**（%.2f / 4）" % (price / 4, price))
L.append("- 成本（货+头程+尾程）：**待老板补充**")
L.append("- 盈亏平衡 ROAS：**待老板补充**（= 售价 / (售价 − 成本 − 支付费率)）")
L.append("")
L.append("## 变体")
L.append("- 颜色：**%d 个**（%d 个四色组合 + %d 个单值）" % (len(colors), len(combo), len(single)))
for i, c in enumerate(colors, 1):
    tag = ""
    if c["combo"] and c.get("repeated"):
        tag = "（含同色重复，如 2 条同色）"
    if not c["combo"]:
        tag = "（单值 = 4 条同色豹纹）"
    L.append("  %d. `%s` — %d 码%s" % (i, c["name"], c["sizeCount"], tag))
L.append("- 尺码：%s（**%d 个，含 XXS**）" % ("、".join(sizes), len(sizes)))
L.append("- 库存：%d（%d 变体 × 1000，CONTINUE）" % (total_variants * 1000, total_variants))
L.append("")
L.append("## 可以说的卖点（必须可验证）")
L.append("")
L.append("| 卖点 | 证据/来源 | 可用于广告？ |")
L.append("|---|---|---|")
L.append("| 每单 4 条（4-Pack） | 标题 `(4-Pack)` + 207 变体结构 + 董事长确认 | 可 |")
L.append("| 23 个颜色可选（含豹纹四件同色） | 后台 option1 实读 | 可 |")
L.append("| 9 个尺码 XXS–XXXXL | 后台 option2 实读 | 可 |")
L.append("| Ultra-soft / 宽松阔腿（wide-leg） | 原始描述原文 | 可 |")
L.append("| 透气（breathable） | 原始描述原文 | 可 |")
L.append("| 有口袋（pocket，标题） | 标题原文 | 可 |")
L.append("| 抽绳腰（drawstring closure） | 原始描述原文 | 可 |")
L.append("| 聚酯纤维（polyester） | 原始描述原文 | 可 |")
L.append("| 可机洗（machine washable） | 原始描述原文 | 可 |")
L.append("| 适用：篮球 / 跑步 / 健身 / 秋冬季 | 原始描述原文 | 可 |")
L.append("")
L.append("## 绝对不能说的")
L.append("- 「可选 2-pack / 2 件装 / 单条可买」——店里没有")
L.append("- 「4 条同色可自选 / 任意颜色拼 4 条」——系统无此选项")
L.append("- 描述中未出现的材质成分比例、克重、产地、认证、防晒/保暖指数")
L.append("- 医疗、功效、「永久」、「最好」、虚构折扣、虚假库存紧迫感")
L.append("- 具体到货天数、免运费门槛——以网站政策页为准，不由商品页承诺")
L.append("")
L.append("## 规格")
L.append("- 材质：聚酯纤维（polyester，原文「Made from polyester」）")
L.append("- 尺码表（cm/in + 测量方法）：**待老板补充**")
L.append("- 颜色与实物色差说明：**待老板补充**（拼色组合共 %d 种，建议补一张真实拼色样图）" % len(combo))
L.append("- 重量 / 包装：**待老板补充**（4 条装的包裹重量直接影响运费，属必补项）")
L.append("")
L.append("## 履约")
L.append("- 发货仓 / 处理时效：**待老板补充**")
L.append("- 运输方式 / 妥投时效（按国家）：**待老板补充**")
L.append("- 物流商与查询链接：**待老板补充**")
L.append("")
L.append("## 售后政策（须与网站 Refund Policy 一致）")
L.append("- 退货期限：30 天（见网站 Refund Policy）")
L.append("- 谁付退货运费：**待老板补充**")
L.append("- 换货规则：**待老板补充**")
L.append("- 不退情形：**待老板补充**")
L.append("")
L.append("## 原始描述（Shopify 后台 · 2026-11-23 实读）")
L.append("")
L.append("> ⚠️ 当前线上描述仍含 2 处「2-pack」表述与「XS through XXXXL」（漏 XXS），"
         "待 `stores/wardrobeclear/变更单/2026-11-23-4-Pack售卖口径变更单.md` 批准后改成只卖 4-pack；改完这里同步替换。")
L.append("")
L.append("```")
L.append(raw_desc)
L.append("```")
L.append("")
L.append("## 图片")
L.append("")
L.append("共 **%d 张**（全部缺 alt 文本）：" % len(imgs))
L.append("")
L.append("| # | position | alt | 尺寸 | 文件名 |")
L.append("|---|---|---|---|---|")
for im in imgs:
    fn = str(im["src"]).split("/")[-1].split("?")[0]
    L.append("| %d | %s | %s | %sx%s | `%s` |" % (
        imgs.index(im) + 1, im["position"], ("`%s`" % im["alt"]) if im["alt"] else "**（无）**",
        im["width"], im["height"], fn))
L.append("")
L.append("## 已检测到的问题")
L.append("- **%d 张图片全部缺 alt 文本**（影响 SEO 与无障碍）" % len(imgs))
L.append("- **%d 个变体全部缺 SKU**（无法与库存/成本表对齐）" % J["variants_missing_sku"])
L.append("- 无划线价（compareAtPrice = 0）")
L.append("- **变体过多（%d 个）**，结账页 23 色 × 9 码选择困难" % total_variants)
L.append("- 原始描述与售卖口径矛盾：写了「可选 2-pack」（0 个 2-pack 变体）、写了「XS through XXXXL」（漏在售的 XXS）、颜色举例漏了豹纹 → 待变更单批准后修正")
L.append("- SEO 描述与标题相同或缺失")
L.append("")
L.append("## 拒付风险点")
L.append("- **豹纹「同价不同量」风险：已排除**——董事长 2026-11-23 确认豹纹 = 4 条（见「售卖口径」）。")
L.append("- 色差：%d 个拼色组合，页面只有 %d 张图，客户可能收到的颜色搭配与主图不同 → 建议补拼色实拍。" % (len(combo), len(imgs)))
L.append("- 尺码：9 码跨度大且无尺码表 → 建议尽快补 cm/in 尺码表。")
L.append("- 到货时效：商品页未承诺天数，以物流政策页为准。")
L.append("- 2-pack 表述残留：客户若截图「可选 2-pack」会主张描述不实 → 本单正是要修掉这一处。")
L.append("")

os.makedirs(os.path.dirname(FACTS), exist_ok=True)
with open(FACTS, "w", encoding="utf-8") as f:
    f.write("\n".join(L))
print(FACTS)
print("lines", len(L), "bytes", os.path.getsize(FACTS))
