// 只读回读：目标 listing 的 207 个变体价格逐个核对（前台 .js + products.json 双源）
// 用法：node verify-prices-15454997283049.js [--expect=19.99]
// 输出：控制台摘要 + verify-<时间戳>.json
const https = require('https');
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const HOST = 'wardrobeclear.com';
const HANDLE = 'fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants';
const arg = process.argv.find((a) => a.startsWith('--expect='));
const EXPECT = arg ? Math.round(parseFloat(arg.split('=')[1]) * 100) : null;

function get(u, depth = 0) {
  return new Promise((res) => {
    https
      .get(u, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (r) => {
        if ([301, 302, 307, 308].includes(r.statusCode) && r.headers.location && depth < 5) {
          const l = r.headers.location.startsWith('http') ? r.headers.location : new URL(r.headers.location, u).href;
          r.resume();
          return res(get(l, depth + 1));
        }
        const ch = [];
        r.on('data', (c) => ch.push(c));
        r.on('end', () => res({ status: r.statusCode, body: Buffer.concat(ch).toString('utf8') }));
      })
      .on('error', (e) => res({ status: 0, body: 'ERR ' + e.message }));
  });
}

(async () => {
  const r = await get(`https://${HOST}/products/${HANDLE}.js?t=${Date.now()}`);
  if (r.status !== 200) {
    console.log('FETCH_FAIL status=' + r.status);
    process.exit(3);
  }
  const j = JSON.parse(r.body);
  const variants = j.variants.map((v) => ({
    id: v.id,
    title: v.title,
    color: v.option1,
    size: v.option2,
    price_cents: v.price,
    price_usd: (Number(v.price) / 100).toFixed(2),
    compare_at_price: v.compare_at_price,
    available: v.available,
  }));
  const prices = variants.map((v) => v.price_cents);
  const dist = {};
  for (const p of prices) dist[p] = (dist[p] || 0) + 1;
  const mismatch = EXPECT === null ? [] : variants.filter((v) => v.price_cents !== EXPECT);

  const out = {
    checkedAt: new Date().toISOString(),
    url: `https://${HOST}/products/${HANDLE}.js`,
    productId: j.id,
    title: j.title,
    variantsCount: variants.length,
    expectCents: EXPECT,
    distinctPrices: dist,
    mismatchCount: mismatch.length,
    mismatchSample: mismatch.slice(0, 20),
    variants,
  };
  const file = path.join(DIR, `verify-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  fs.writeFileSync(file, JSON.stringify(out, null, 1));

  console.log('productId      :', j.id);
  console.log('variants       :', variants.length);
  console.log('distinct prices:', JSON.stringify(dist));
  if (EXPECT !== null) {
    console.log('expect         :', EXPECT, '(' + (EXPECT / 100).toFixed(2) + ')');
    console.log('mismatch       :', mismatch.length, mismatch.length ? '→ 未通过' : '→ 全部一致');
    if (mismatch.length) console.log('sample         :', JSON.stringify(mismatch.slice(0, 5)));
  }
  console.log('evidence       :', path.basename(file));
})();
