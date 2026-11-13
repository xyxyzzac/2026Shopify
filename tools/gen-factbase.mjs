// 从 products.json 批量生成产品事实库骨架 + 索引 + 自动问题检测
// 用法: node tools/gen-factbase.mjs
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "data", "店铺", "products.json");
const outDir = path.join(root, "产品事实库");
const raw = JSON.parse(fs.readFileSync(src, "utf8"));
const products = raw.products || raw;
fs.mkdirSync(outDir, { recursive: true });

const issues = [];
const index = [];

const clean = (s = "") =>
  String(s)
    .replace(/\uFFFD/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const stripHtml = (s = "") =>
  clean(
    String(s)
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
  );

const sizes = (v = []) => {
  const order = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL", "XXXXL"];
  return order.filter((s) => v.includes(s));
};

for (const p of products) {
  const desc = stripHtml(p.descriptionText || "");
  const variants = p.variants || [];
  const colors = new Set();
  const sizeSet = new Set();
  for (const v of variants) {
    const parts = String(v.title || "").split(" / ");
    if (parts.length === 2) {
      colors.add(parts[0].trim());
      sizeSet.add(parts[1].trim());
    }
  }
  const colorList = [...colors].slice(0, 30);
  const sizeList = sizes([...sizeSet]);
  const price = p.priceMin;
  const compare = (p.compareAtValues || [])[0];
  const hasDiscount = compare && compare !== "0.00" && Number(compare) > Number(price);
  const pIssues = [];

  if (/ai generated/i.test(desc)) pIssues.push("描述中含 `This information is AI generated`，客户可见，需删除");
  if ((p.imagesMissingAlt || 0) > 0) pIssues.push(`${p.imagesMissingAlt} 张图片缺 alt 文本`);
  if ((p.variantsMissingSku || 0) > 0) pIssues.push(`${p.variantsMissingSku} 个变体缺 SKU`);
  if (!desc || desc.length < 40) pIssues.push("描述为空或过短");
  if (/\uFFFD/.test(p.descriptionText || "")) pIssues.push("描述含乱码字符，需重新录入");
  if (!hasDiscount) pIssues.push("无划线价（compareAtPrice = 0）");
  if (!p.seo?.description || p.seo.description === p.title) pIssues.push("SEO 描述与标题相同或缺失");
  if (variants.length > 60) pIssues.push(`变体过多（${variants.length} 个），结账页选择困难`);
  if (!sizeList.length && variants.length > 5) pIssues.push("尺码命名不统一，无法自动生成尺码表");

  issues.push({ handle: p.handle, title: p.title, list: pIssues });
  index.push({
    handle: p.handle,
    title: p.title,
    price,
    compareAt: compare,
    currency: p.currency,
    status: p.status,
    variants: variants.length,
    images: p.imageCount,
    inventory: p.totalInventory,
    descLen: desc.length,
    issues: pIssues.length,
  });

  const md = `# ${p.title}

> Shopify handle: \`${p.handle}\`
> 状态：${p.status}　|　类型：${p.productType}　|　供应商：${p.vendor}
> 本文件由脚本从 Shopify 后台自动生成，**所有内容需老板确认后才能用于广告**。

## 基本信息
- SKU / 变体：${variants.length} 个变体${(p.variantsMissingSku || 0) > 0 ? "（部分缺 SKU）" : ""}
- 售价：${price} ${p.currency}${hasDiscount ? `　划线价：${compare} ${p.currency}` : "　划线价：无"}
- 成本（货+头程+尾程）：**待老板补充**
- 盈亏平衡 ROAS：**待老板补充**（= 售价 / (售价 − 成本 − 支付费率)）

## 变体
${colorList.length ? `- 颜色：${colorList.join("、")}` : "- 颜色：单一"}
${sizeList.length ? `- 尺码：${sizeList.join("、")}` : "- 尺码：无尺码选项"}
- 库存：${p.totalInventory}（${(p.inventoryPolicies || []).join(", ")}）

## 可以说的卖点（必须可验证）
| 卖点 | 证据/来源 | 可用于广告？ |
|---|---|---|
| 待从下方描述中提取 | [Shopify 后台] | 待确认 |

## 绝对不能说的
- 描述中未出现的材质、功能、认证、产地
- 医疗、功效、"永久"、"最好"、虚构折扣、虚假库存紧迫感

## 规格
- 材质：**待老板补充**
- 尺码表（cm/in + 测量方法）：**待老板补充**
- 颜色与实物色差说明：**待老板补充**
- 重量 / 包装：**待老板补充**

## 履约
- 发货仓 / 处理时效：**待老板补充**
- 运输方式 / 妥投时效（按国家）：**待老板补充**
- 物流商与查询链接：**待老板补充**

## 售后政策（须与网站 Refund Policy 一致）
- 退货期限：30 天（见网站）
- 谁付退货运费：**待老板补充**
- 换货规则：**待老板补充**
- 不退情形：**待老板补充**

## 原始描述（Shopify 后台）
\`\`\`
${desc.slice(0, 6000) || "（无描述）"}
\`\`\`

## 图片
${(p.images || []).slice(0, 12).map((u, i) => `${i + 1}. ${typeof u === "string" ? u : u.src || u.url || ""}`).join("\n") || "（无）"}

## 已检测到的问题
${pIssues.length ? pIssues.map((x) => `- ${x}`).join("\n") : "- 无"}

## 拒付风险点
- 待评估（色差 / 尺码 / 到货慢 / 描述夸大）
`;
  fs.writeFileSync(path.join(outDir, `${p.handle}.md`), md, "utf8");
}

const idx = `# 产品索引

共 ${index.length} 个产品。按价格排序。

| handle | 标题 | 价格 | 划线价 | 变体 | 图片 | 描述长度 | 问题数 |
|---|---|---|---|---|---|---|---|
${index
  .sort((a, b) => Number(b.price) - Number(a.price))
  .map((x) => `| \`${x.handle}\` | ${x.title.replace(/\|/g, "/")} | ${x.price} | ${x.compareAt} | ${x.variants} | ${x.images} | ${x.descLen} | ${x.issues} |`)
  .join("\n")}

## 全部价目

${index
  .sort((a, b) => Number(a.price) - Number(b.price))
  .map((x) => `- ${x.price} ${x.currency} — ${x.title}`)
  .join("\n")}
`;
fs.writeFileSync(path.join(outDir, "_索引.md"), idx, "utf8");

const issueMd = `# 产品自动检测问题清单

由脚本扫描 Shopify 后台数据生成，未使用模型。

${issues
  .filter((x) => x.list.length)
  .map((x) => `## ${x.title}\n\`${x.handle}\`\n\n${x.list.map((i) => `- ${i}`).join("\n")}\n`)
  .join("\n")}

## 统计
- 产品总数：${index.length}
- 有问题产品：${issues.filter((x) => x.list.length).length}
- 描述含 "AI generated"：${issues.filter((x) => x.list.some((i) => i.includes("AI generated"))).length}
- 图片缺 alt：${issues.filter((x) => x.list.some((i) => i.includes("缺 alt"))).length}
- 无划线价：${issues.filter((x) => x.list.some((i) => i.includes("划线价"))).length}
- 变体超过 60：${issues.filter((x) => x.list.some((i) => i.includes("变体过多"))).length}
`;
fs.writeFileSync(path.join(outDir, "_问题清单.md"), issueMd, "utf8");

console.log(JSON.stringify({ products: index.length, generated: index.length, issues: issues.filter((x) => x.list.length).length }, null, 2));
