// 只读：拉取 WC 15454997283049 全量结构，落盘 JSON，供事实库重建（不写店）
const https = require('node:https');
const fs = require('node:fs');
const path = require('node:path');

const HANDLE = 'fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants';
const START = `https://xhj8pg-ir.myshopify.com/products/${HANDLE}.js`;
const OUT = path.join(__dirname, 'product-4pack-full.json');

function get(url, depth = 0) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'user-agent': 'Mozilla/5.0 ops-readonly' } }, res => {
      if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location && depth < 5) {
        res.resume();
        return resolve(get(new URL(res.headers.location, url).toString(), depth + 1));
      }
      let d = '';
      res.on('data', c => (d += c));
      res.on('end', () => resolve({ status: res.statusCode, body: d }));
    }).on('error', reject);
  });
}

(async () => {
  const r = await get(START);
  if (r.status !== 200) { console.error('HTTP', r.status, r.body.slice(0, 200)); process.exit(1); }
  const p = JSON.parse(r.body);

  const byColor = new Map();
  for (const v of p.variants) {
    const c = v.option1;
    if (!byColor.has(c)) byColor.set(c, []);
    byColor.get(c).push(v.option2);
  }
  const colors = [...byColor.entries()].map(([name, sizes]) => ({
    name,
    sizeCount: sizes.length,
    sizes: [...new Set(sizes)],
    combo: /\+/.test(name),
    repeated: /\+/.test(name) ? (() => {
      const parts = name.split('+').map(s => s.trim().toLowerCase());
      return new Set(parts).size < parts.length;
    })() : null,
  }));

  const out = {
    handle: p.handle,
    id: p.id,
    title: p.title,
    vendor: p.vendor,
    type: p.type,
    published_at: p.published_at,
    description_len: (p.description || '').replace(/<[^>]+>/g, '').trim().length,
    description_html_len: (p.description || '').length,
    description: p.description,
    images: p.images.map(i => ({ id: i.id, position: i.position, alt: i.alt, width: i.width, height: i.height, src: i.src })),
    image_count: p.images.length,
    variants_count: p.variants.length,
    options: p.options,
    prices: [...new Set(p.variants.map(v => v.price))],
    compare_at: [...new Set(p.variants.map(v => v.compare_at_price))],
    available: p.variants.filter(v => v.available).length,
    variants_missing_sku: p.variants.filter(v => !v.sku).length,
    colors,
    color_count: colors.length,
    titles_with_2pack: p.variants.filter(v => /2\s*-?\s*pack/i.test(v.title)).length,
    titles_with_4pack: p.variants.filter(v => /4\s*-?\s*pack/i.test(v.title)).length,
  };
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1), 'utf8');
  console.log(JSON.stringify({
    variants: out.variants_count, colors: out.color_count, images: out.image_count,
    prices: out.prices, compare_at: out.compare_at, available: out.available,
    missing_sku: out.variants_missing_sku, sizes: p.options[1] && p.options[1].values.length,
    titles2: out.titles_with_2pack, titles4: out.titles_with_4pack, out: OUT,
  }, null, 1));
})();
