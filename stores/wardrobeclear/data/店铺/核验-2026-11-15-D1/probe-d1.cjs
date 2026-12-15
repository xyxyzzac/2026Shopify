// D1 运费/政策/折扣 只读核验（不下单、不付款、不改店铺）
// 用法: node probe-d1.cjs <mode>   mode = products | shipping | policies | discounts
const fs = require('fs');
const path = require('path');

const BASE = 'https://wardrobeclear.com';
const OUT = __dirname;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const jar = {};
function cookieHeader() { return Object.entries(jar).map(([k, v]) => k + '=' + v).join('; '); }
function absorb(res) {
  let list = [];
  if (typeof res.headers.getSetCookie === 'function') list = res.headers.getSetCookie();
  else {
    const raw = res.headers.get('set-cookie');
    if (raw) list = raw.split(/,(?=\s*[^;=]+=)/);
  }
  for (const c of list) {
    const kv = c.split(';')[0];
    const i = kv.indexOf('=');
    if (i > 0) jar[kv.slice(0, i).trim()] = kv.slice(i + 1).trim();
  }
}

async function req(url, opts = {}, tries = 3) {
  for (let a = 0; a < tries; a++) {
    const headers = Object.assign({ 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' }, opts.headers || {});
    if (Object.keys(jar).length) headers.Cookie = cookieHeader();
    const r = await fetch(url, Object.assign({}, opts, { headers, redirect: 'manual' }));
    absorb(r);
    const text = await r.text();
    if (r.status === 429 && a < tries - 1) { await sleep(20000 * (a + 1)); continue; }
    return { status: r.status, location: r.headers.get('location'), text, url };
  }
}

function save(name, obj) {
  const p = path.join(OUT, name);
  fs.writeFileSync(p, typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2), 'utf8');
  return p;
}

// 极简 HTML -> 纯文本（保留块级换行），用于逐行号定位
function htmlToLines(html) {
  let s = html;
  s = s.replace(/<script[\s\S]*?<\/script>/gi, ' ');
  s = s.replace(/<style[\s\S]*?<\/style>/gi, ' ');
  s = s.replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ');
  s = s.replace(/<br\s*\/?>/gi, '\n');
  s = s.replace(/<\/(p|div|li|h1|h2|h3|h4|h5|h6|tr|td|th|section|ul|ol|table|header|footer|main|article)>/gi, '\n');
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&rsquo;/g, "'").replace(/&mdash;/g, '—').replace(/&ndash;/g, '–');
  const lines = s.split('\n').map((x) => x.replace(/[ \t]+/g, ' ').trim()).filter((x) => x.length > 0);
  return lines;
}

async function getProducts() {
  const r = await req(BASE + '/products.json?limit=250', { headers: { Accept: 'application/json' } });
  save('raw-products.status.txt', 'status=' + r.status + '\nbytes=' + r.text.length);
  if (r.status !== 200) { console.log('products FAILED status', r.status, r.text.slice(0, 120)); return null; }
  const j = JSON.parse(r.text);
  save('raw-products-2026-11-15.json', j);
  console.log('products ok:', j.products.length, 'products');
  return j;
}

function pick(j, price) {
  for (const p of j.products) {
    for (const v of p.variants) {
      if (Math.abs(Number(v.price) - price) < 0.001 && v.available) {
        return { product: p.title, handle: p.handle, variantId: v.id, price: Number(v.price), sku: v.sku };
      }
    }
  }
  return null;
}

async function shipping() {
  const j = JSON.parse(fs.readFileSync(path.join(OUT, 'raw-products-2026-11-15.json'), 'utf8'));
  const v99 = pick(j, 9.9), v2560 = pick(j, 25.6);
  console.log('variant 9.90 :', JSON.stringify(v99));
  console.log('variant 25.60:', JSON.stringify(v2560));
  save('variants-used.json', { v99, v2560 });

  const cases = [
    { label: 'A_9.90', items: [{ id: v99.variantId, quantity: 1 }], expect: '9.90' },
    { label: 'B_25.60', items: [{ id: v2560.variantId, quantity: 1 }], expect: '25.60' },
    { label: 'C_35.50', items: [{ id: v2560.variantId, quantity: 1 }, { id: v99.variantId, quantity: 1 }], expect: '35.50' },
    { label: 'D_51.20', items: [{ id: v2560.variantId, quantity: 2 }], expect: '51.20' },
  ];
  const results = [];
  for (const c of cases) {
    console.log('--- case', c.label, '---');
    await req(BASE + '/cart/clear.js', { method: 'POST', headers: { Accept: 'application/json' } });
    await sleep(2500);
    const add = await req(BASE + '/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ items: c.items }),
    });
    save('cart-add-' + c.label + '.json', { status: add.status, expect: c.expect, body: add.text.slice(0, 2000) });
    await sleep(2500);
    const cart = await req(BASE + '/cart.js', { headers: { Accept: 'application/json' } });
    let cartJ = null;
    try { cartJ = JSON.parse(cart.text); } catch (e) { }
    save('cart-' + c.label + '.json', { status: cart.status, expect: c.expect, cart: cartJ, raw: cartJ ? undefined : cart.text.slice(0, 500) });
    console.log('cart status', cart.status, 'total_price', cartJ && cartJ.total_price, 'currency', cartJ && cartJ.currency);
    await sleep(2500);
    const rateUrl = BASE + '/cart/shipping_rates.json?shipping_address[country]=United%20States&shipping_address[province]=California&shipping_address[zip]=90001';
    const rates = await req(rateUrl, { headers: { Accept: 'application/json' } });
    let rateJ = null;
    try { rateJ = JSON.parse(rates.text); } catch (e) { }
    save('shipping-rates-' + c.label + '.json', { status: rates.status, url: rateUrl, expect_subtotal: c.expect, body: rateJ || rates.text.slice(0, 800) });
    console.log('rates status', rates.status, rateJ ? JSON.stringify((rateJ.shipping_rates || []).map((x) => x.name + '=' + x.price + ' ' + x.currency + ' days=' + JSON.stringify(x.delivery_days))) : rates.text.slice(0, 120));
    results.push({
      label: c.label, expected_subtotal: c.expect,
      cart_status: cart.status, subtotal: cartJ ? cartJ.total_price / 100 : null, currency: cartJ ? cartJ.currency : null,
      rates_status: rates.status, rate_url: rateUrl,
      rates: rateJ ? (rateJ.shipping_rates || []).map((x) => ({ name: x.name, price: x.price, currency: x.currency, delivery_days: x.delivery_days })) : null,
      raw: rateJ ? undefined : rates.text.slice(0, 200),
    });
    await sleep(6000);
  }
  save('shipping-summary.json', { measuredAt: new Date().toISOString(), us_address: 'United States / California / 90001', results });
  console.log('SUMMARY\n' + JSON.stringify(results, null, 2));
}

async function policies() {
  const urls = [
    '/policies/shipping-policy',
    '/pages/shipping-policy',
    '/policies/refund-policy',
    '/policies/terms-of-service',
    '/policies/privacy-policy',
    '/pages/contact-us',
    '/',
  ];
  const report = [];
  for (const u of urls) {
    const r = await req(BASE + u);
    const safe = u.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'root';
    save('page-' + safe + '.html', r.text);
    const lines = htmlToLines(r.text);
    save('text-' + safe + '.txt', lines.map((l, i) => (i + 1) + ': ' + l).join('\n'));
    const hits = [];
    lines.forEach((l, i) => {
      if (/\$\s?9\.99|9\.99\s?(USD|dollar)|\b9\.99\b|30 countries|thirty countries|30 destinations|237 countries|worldwide|over \$30|Standard|4\.99|\$25|30 国|全球 ?237/i.test(l)) {
        hits.push({ line: i + 1, text: l.slice(0, 400) });
      }
    });
    report.push({ url: BASE + u, status: r.status, location: r.location || null, bytes: r.text.length, lines: lines.length, hits });
    console.log(u, r.status, 'hits', hits.length);
    await sleep(6000);
  }
  save('policy-scan-summary.json', { measuredAt: new Date().toISOString(), pages: report });
}

async function discounts() {
  const j = JSON.parse(fs.readFileSync(path.join(OUT, 'raw-products-2026-11-15.json'), 'utf8'));
  const v99 = pick(j, 9.9);
  const codes = ['CT1FXZS2Y90X', 'TESTSHIP', 'ZZZINVALIDCONTROL9'];
  const out = [];
  for (const code of codes) {
    console.log('--- code', code, '---');
    await req(BASE + '/cart/clear.js', { method: 'POST', headers: { Accept: 'application/json' } });
    await sleep(2500);
    const add = await req(BASE + '/cart/add.js', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ items: [{ id: v99.variantId, quantity: 1 }] }),
    });
    await sleep(2500);
    const before = await req(BASE + '/cart.js', { headers: { Accept: 'application/json' } });
    const beforeJ = JSON.parse(before.text);
    const d = await req(BASE + '/discount/' + encodeURIComponent(code) + '?redirect=/cart');
    const after = await req(BASE + '/cart.js', { headers: { Accept: 'application/json' } });
    const afterJ = JSON.parse(after.text);
    save('discount-' + code + '.json', {
      code, discount_status: d.status, discount_location: d.location,
      before: { total_price: beforeJ.total_price, currency: beforeJ.currency, keys: Object.keys(beforeJ) },
      after: { total_price: afterJ.total_price, currency: afterJ.currency, keys: Object.keys(afterJ), discount_codes: afterJ.discount_codes, cart_level_discount_applications: afterJ.cart_level_discount_applications },
      discount_body_snippet: d.text.slice(0, 600),
    });
    console.log(code, 'discount status', d.status, 'loc', d.location, '| before', beforeJ.total_price, 'after', afterJ.total_price, '| discount_codes', JSON.stringify(afterJ.discount_codes));
    out.push({ code, status: d.status, location: d.location, before_total: beforeJ.total_price, after_total: afterJ.total_price, discount_codes: afterJ.discount_codes || null });
    await sleep(6000);
  }
  save('discount-summary.json', { measuredAt: new Date().toISOString(), results: out });
}

(async () => {
  const mode = process.argv[2];
  if (mode === 'products') await getProducts();
  else if (mode === 'shipping') await shipping();
  else if (mode === 'policies') await policies();
  else if (mode === 'discounts') await discounts();
  else console.log('usage: node probe-d1.cjs products|shipping|policies|discounts');
})().catch((e) => console.log('ERR', e && e.message));
