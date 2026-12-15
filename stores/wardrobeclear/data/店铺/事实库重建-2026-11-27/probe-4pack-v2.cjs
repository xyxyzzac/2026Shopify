// 只读：重组 4-Pack 运动裤线上真实结构（v2）
// 修正：Shopify product.js 的 images 是「纯 URL 字符串数组」，不是对象数组。
// 用法：node probe-4pack-v2.cjs
const https = require('node:https');
const fs = require('node:fs');
const path = require('node:path');

const HANDLE = 'fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants';
const START = `https://xhj8pg-ir.myshopify.com/products/${HANDLE}.js`;
const OUT = path.join(__dirname, 'product-4pack-v2.json');

function get(url, depth = 0) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'user-agent': 'Mozilla/5.0 ops-readonly' } }, res => {
      if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location && depth < 5) {
        res.resume();
        return resolve(get(new URL(res.headers.location, url).toString(), depth + 1));
      }
      let d = '';
      res.on('data', c => (d += c));
      res.on('end', () => resolve({ status: res.statusCode, body: d, url: res.headers.location || url }));
    }).on('error', reject);
  });
}

function fileName(u) {
  return String(u).split('/').pop().split('?')[0];
}

(async () => {
  const r = await get(START);
  if (r.status !== 200) { console.error('HTTP', r.status, r.body.slice(0, 300)); process.exit(1); }
  const p = JSON.parse(r.body);

  // 图片：纯字符串数组 → 只取字符串本身，不猜字段
  const images = (p.images || []).map((u, i) => ({
    position: i + 1,
    url: String(u),
    file: fileName(u),
    alt: null, // product.js 不返回 alt；后台 28 张均无 alt（2026-11-23 核查结论）
  }));

  const variants = p.variants.map(v => ({
    id: v.id,
    title: v.title,
    color: v.option1,
    size: v.option2,
    price: Number(v.price) / 100,
    compare_at: v.compare_at_price == null ? null : Number(v.compare_at_price) / 100,
    sku: v.sku || null,
    available: !!v.available,
    inventory_quantity: v.inventory_quantity,
    inventory_management: v.inventory_management,
  }));

  const byColor = new Map();
  for (const v of variants) {
    if (!byColor.has(v.color)) byColor.set(v.color, { name: v.color, variants: [], prices: new Set(), sizes: [] });
    const c = byColor.get(v.color);
    c.variants.push(v);
    c.prices.add(v.price);
    c.sizes.push(v.size);
  }
  const colors = [...byColor.values()].map(c => ({
    name: c.name,
    variant_count: c.variants.length,
    sizes: c.sizes,
    size_count: new Set(c.sizes).size,
    prices: [...c.prices].sort((a, b) => a - b),
    combo: c.name.includes('+'),
    parts: c.name.includes('+') ? c.name.split('+').map(s => s.trim()) : [c.name.trim()],
  }));

  const priceTiers = new Map();
  for (const c of colors) {
    const k = c.prices.join('/');
    if (!priceTiers.has(k)) priceTiers.set(k, []);
    priceTiers.get(k).push(c.name);
  }

  const sizesAll = p.options.find(o => /size/i.test(o.name))?.values || [...new Set(variants.map(v => v.size))];

  const out = {
    probed_at: new Date().toISOString(),
    source_url: START,
    handle: p.handle,
    id: p.id,
    title: p.title,
    vendor: p.vendor,
    product_type: p.type,
    tags: p.tags,
    published_at: p.published_at,
    created_at: p.created_at,
    options: p.options,
    variants_count: variants.length,
    colors_count: colors.length,
    sizes_count: sizesAll.length,
    sizes: sizesAll,
    images_count: images.length,
    images,
    price_tiers: [...priceTiers.entries()].map(([k, names]) => ({ prices: k, color_count: names.length, colors: names })),
    all_prices: [...new Set(variants.map(v => v.price))].sort((a, b) => a - b),
    compare_at_values: [...new Set(variants.map(v => v.compare_at))],
    available_count: variants.filter(v => v.available).length,
    missing_sku_count: variants.filter(v => !v.sku).length,
    description_html: p.description,
    description_text: String(p.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
    colors,
    variants,
  };
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1), 'utf8');

  console.log(JSON.stringify({
    variants: out.variants_count, colors: out.colors_count, sizes: out.sizes_count,
    images: out.images_count, all_prices: out.all_prices, compare_at: out.compare_at_values,
    price_tiers: out.price_tiers.map(t => ({ prices: t.prices, color_count: t.color_count })),
    available: out.available_count, missing_sku: out.missing_sku_count, out: OUT,
  }, null, 1));
})();
