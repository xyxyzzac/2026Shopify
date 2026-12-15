// 只读核查：WC 商品 15454997283049 的实际售卖形态（不写店）
const https = require('node:https');

const HANDLE = 'fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants';
const TARGET = `https://xhj8pg-ir.myshopify.com/products/${HANDLE}.js`;

function get(url, depth = 0) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'user-agent': 'Mozilla/5.0 ops-readonly' } }, res => {
      if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location && depth < 5) {
        res.resume();
        const next = new URL(res.headers.location, url).toString();
        console.log('# redirect ->', next);
        return resolve(get(next, depth + 1));
      }
      let d = '';
      res.on('data', c => (d += c));
      res.on('end', () => resolve({ status: res.statusCode, body: d }));
    }).on('error', reject);
  });
}

(async () => {
  const r = await get(TARGET);
  if (r.status !== 200) {
    console.log('HTTP', r.status, r.body.slice(0, 300));
    return;
  }
  const p = JSON.parse(r.body);
  const prices = new Set(p.variants.map(v => v.price));
  const cmp = new Set(p.variants.map(v => v.compare_at_price));
  const out = {
    handle: p.handle,
    title: p.title,
    productId: p.id,
    images: p.images.length,
    variants: p.variants.length,
    options: p.options.map((o, i) => ({
      index: i + 1,
      name: o.name,
      values: o.values.length,
      sample: o.values.slice(0, 5),
    })),
    priceSet: [...prices],
    compareAtSet: [...cmp],
    availableCount: p.variants.filter(v => v.available).length,
    sampleVariantTitles: p.variants.slice(0, 6).map(v => ({ title: v.title, price: v.price, sku: v.sku || null })),
    colorValuesAll: p.options[0] ? p.options[0].values : [],
    titlesWith2pack: p.variants.filter(v => /2\s*-?\s*pack/i.test(v.title)).length,
    titlesWith4pack: p.variants.filter(v => /4\s*-?\s*pack/i.test(v.title)).length,
  };
  console.log(JSON.stringify(out, null, 2));
})();

