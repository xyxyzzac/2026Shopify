// 统计 products.json，输出 data/店铺/stats.json 供分析用
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const raw = JSON.parse(fs.readFileSync(path.join(root, "data", "店铺", "products.json"), "utf8"));
const products = raw.products || raw;

const num = (x) => Number(x) || 0;
const stat = {
  total: products.length,
  byStatus: {},
  byType: {},
  price: { min: Infinity, max: 0, avg: 0, buckets: {} },
  variants: { total: 0, missingSku: 0, over60: 0 },
  images: { total: 0, missingAlt: 0 },
  desc: { empty: 0, short: 0, aiGenerated: 0, avgLen: 0, withSizes: 0 },
  discount: { none: 0, has: 0 },
  inventory: { total: 0, policyContinue: 0 },
  seo: { dupTitle: 0 },
  products: [],
};

let priceSum = 0;
let descSum = 0;
for (const p of products) {
  stat.byStatus[p.status] = (stat.byStatus[p.status] || 0) + 1;
  stat.byType[p.productType] = (stat.byType[p.productType] || 0) + 1;
  const price = num(p.priceMin);
  priceSum += price;
  stat.price.min = Math.min(stat.price.min, price);
  stat.price.max = Math.max(stat.price.max, price);
  const b = price < 20 ? "<20" : price < 30 ? "20-30" : price < 50 ? "30-50" : ">=50";
  stat.price.buckets[b] = (stat.price.buckets[b] || 0) + 1;

  stat.variants.total += p.variantCount || 0;
  stat.variants.missingSku += p.variantsMissingSku || 0;
  if ((p.variantCount || 0) > 60) stat.variants.over60++;

  stat.images.total += p.imageCount || 0;
  stat.images.missingAlt += p.imagesMissingAlt || 0;

  const d = String(p.descriptionText || "");
  descSum += d.length;
  if (!d.trim()) stat.desc.empty++;
  else if (d.length < 100) stat.desc.short++;
  if (/ai generated/i.test(d)) stat.desc.aiGenerated++;
  if (/(XXS|XS|S|M|L|XL|XXL|XXXL)/.test(d) && /(cm|inch|size)/i.test(d)) stat.desc.withSizes++;

  const c = (p.compareAtValues || [])[0];
  if (c && c !== "0.00" && num(c) > price) stat.discount.has++;
  else stat.discount.none++;

  stat.inventory.total += p.totalInventory || 0;
  if ((p.inventoryPolicies || []).includes("CONTINUE")) stat.inventory.policyContinue++;

  if (!p.seo?.description || p.seo.description === p.title) stat.seo.dupTitle++;

  stat.products.push({
    handle: p.handle,
    title: p.title,
    price,
    compareAt: c || "0.00",
    variants: p.variantCount || 0,
    images: p.imageCount || 0,
    descLen: d.length,
    inventory: p.totalInventory || 0,
    type: p.productType,
    aiGenerated: /ai generated/i.test(d),
    missingAlt: p.imagesMissingAlt || 0,
  });
}
stat.price.avg = +(priceSum / products.length).toFixed(2);
stat.price.min = stat.price.min === Infinity ? 0 : stat.price.min;
stat.desc.avgLen = Math.round(descSum / products.length);
stat.products.sort((a, b) => a.price - b.price);

fs.writeFileSync(path.join(root, "data", "店铺", "stats.json"), JSON.stringify(stat, null, 2), "utf8");
console.log(JSON.stringify({ ...stat, products: stat.products.length }, null, 2));
