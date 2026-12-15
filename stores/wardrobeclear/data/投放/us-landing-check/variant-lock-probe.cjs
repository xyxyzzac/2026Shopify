// D5 落地变体锁探针（只读；同一 URL 串行取，不并发）
// 用法: node variant-lock-probe.cjs
// 输出: variant-lock-probe.json（每条的 httpStatus / bytes / 关键命中）
const fs = require('node:fs');
const path = require('node:path');

const HANDLE =
  'corduroy-polo-collar-sweater-couple-autumn-and-winter-style-plus-velvet-thickened-simple-fashion-lamb-wool-coat-comfort-long-sleeve-clothes-vintage-streetwear-vacation-outfits';
const BASE = 'https://xhj8pg-ir.myshopify.com/products/' + HANDLE;
const VARIANT = '67879858176233';

const TARGETS = [
  { name: 'html-bare', url: BASE },
  { name: 'html-variant', url: BASE + '?variant=' + VARIANT },
  { name: 'html-country', url: BASE + '?country=US' },
  { name: 'html-country-variant', url: BASE + '?country=US&variant=' + VARIANT },
  { name: 'json-js', url: BASE + '.js' },
  { name: 'json-product', url: BASE + '.json' },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function probe(t) {
  const out = { name: t.name, url: t.url };
  try {
    const res = await fetch(t.url, {
      headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) variant-lock-probe' },
    });
    out.httpStatus = res.status;
    const buf = Buffer.from(await res.arrayBuffer());
    out.bytes = buf.length;
    const text = buf.toString('utf8');
    out.title = (text.match(/<title>([^<]{0,120})<\/title>/i) || [])[1] || null;

    // 价格痕迹
    const hits = {};
    for (const p of ['990', '1499', '1999', '9.90', '14.99', '19.99', '$9.90', '$14.99', '$19.99']) {
      const c = text.split(p).length - 1;
      if (c > 0) hits[p] = c;
    }
    out.priceHits = hits;
    out.selectedVariantId = (text.match(/"variant":\{[^}]*"id":(\d+)/) || [])[1] || null;
    out.currencyHits = {
      USD: text.split('"currency":"USD"').length - 1,
      SGD: text.split('"currency":"SGD"').length - 1,
      EUR: text.split('"currency":"EUR"').length - 1,
    };
    // 是否被限流
    out.rateLimited = res.status === 429 || /Too many requests/i.test(text.slice(0, 400));

    if (t.name === 'json-js' || t.name === 'json-product') {
      try {
        const j = JSON.parse(text);
        const variants = (j.variants || []).map((v) => ({
          id: String(v.id),
          title: v.title,
          price: String(v.price),
          available: v.available,
        }));
        out.variantCount = variants.length;
        out.variants = variants;
        out.firstVariant = variants[0] || null;
        out.lockedVariant = variants.find((v) => v.id === VARIANT) || null;
        // 关键：前台默认选中哪个变体 —— 由 first_available_variant 决定，不看数组顺序
        const fav = j.first_available_variant || null;
        out.firstAvailableVariant = fav
          ? { id: String(fav.id), title: fav.title, price: String(fav.price), available: fav.available }
          : null;
        out.defaultIsLocked = out.firstAvailableVariant ? out.firstAvailableVariant.id === VARIANT : null;
        out.options = (j.options || []).map((o) => ({ name: o.name, position: o.position, values: o.values }));
        out.priceMin = j.price_min ?? null;
        out.priceMax = j.price_max ?? null;
      } catch (e) {
        out.parseError = String(e && e.message);
      }
    }
  } catch (e) {
    out.error = String((e && e.message) || e);
  }
  return out;
}

(async () => {
  const results = [];
  for (const t of TARGETS) {
    const r = await probe(t);
    results.push(r);
    console.log(
      [
        r.name,
        'status=' + (r.httpStatus ?? 'ERR'),
        'bytes=' + (r.bytes ?? 0),
        'limited=' + (r.rateLimited ?? ''),
        r.firstVariant ? 'firstVariant=' + r.firstVariant.price : '',
        r.lockedVariant ? 'locked=' + r.lockedVariant.price : '',
        r.error ? 'error=' + r.error : '',
      ]
        .filter(Boolean)
        .join(' ')
    );
    await sleep(1500);
  }
  const outPath = path.join(__dirname, 'variant-lock-probe.json');
  fs.writeFileSync(
    outPath,
    JSON.stringify({ measuredAt: new Date().toISOString(), handle: HANDLE, lockedVariantId: VARIANT, results }, null, 2)
  );
  console.log('wrote ' + outPath);
})();
