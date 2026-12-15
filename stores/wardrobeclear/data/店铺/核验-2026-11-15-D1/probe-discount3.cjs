// D1 折扣码复测 v3：每码独立会话 + 非 JSON 响应退避重试（429/Cloudflare 返回 HTML）
const fs = require('fs');
const path = require('path');
const BASE = 'https://wardrobeclear.com';
const OUT = __dirname;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const save = (n, o) => fs.writeFileSync(path.join(OUT, n), typeof o === 'string' ? o : JSON.stringify(o, null, 2), 'utf8');

function makeClient() {
  const jar = {};
  const cookieHeader = () => Object.entries(jar).map(([k, v]) => k + '=' + v).join('; ');
  function absorb(res) {
    let list = [];
    if (typeof res.headers.getSetCookie === 'function') list = res.headers.getSetCookie();
    else { const raw = res.headers.get('set-cookie'); if (raw) list = raw.split(/,(?=\s*[^;=]+=)/); }
    for (const c of list) { const kv = c.split(';')[0]; const i = kv.indexOf('='); if (i > 0) jar[kv.slice(0, i).trim()] = kv.slice(i + 1).trim(); }
  }
  async function req(url, opts = {}, tries = 3) {
    for (let a = 0; a < tries; a++) {
      const headers = Object.assign({ 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' }, opts.headers || {});
      if (Object.keys(jar).length) headers.Cookie = cookieHeader();
      const r = await fetch(url, Object.assign({}, opts, { headers, redirect: 'manual' }));
      absorb(r);
      const text = await r.text();
      if (r.status === 429 && a < tries - 1) { await sleep(25000 * (a + 1)); continue; }
      return { status: r.status, location: r.headers.get('location'), text };
    }
  }
  return { req, jar };
}

async function getJson(c, url, label) {
  for (let i = 0; i < 5; i++) {
    const r = await c.req(url, { headers: { Accept: 'application/json' } }, 2);
    try { return { r, j: JSON.parse(r.text) }; }
    catch (e) { console.log('   [' + label + '] non-JSON status', r.status, JSON.stringify(r.text.slice(0, 60)), '- backoff 25s'); await sleep(25000); }
  }
  throw new Error(label + ' 连续非 JSON 响应，放弃');
}

const RATE_URL = BASE + '/cart/shipping_rates.json?shipping_address[country]=United%20States&shipping_address[province]=California&shipping_address[zip]=90001';

async function runCode(code, variantId, subtotalLabel) {
  const c = makeClient();
  await c.req(BASE + '/cart/clear.js', { method: 'POST', headers: { Accept: 'application/json' } });
  await sleep(4000);
  const add = await c.req(BASE + '/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ items: [{ id: variantId, quantity: 1 }] }) });
  await sleep(4000);
  const before = await getJson(c, BASE + '/cart.js', 'before-cart');
  const beforeJ = before.j;
  const br = await getJson(c, RATE_URL, 'before-rates').catch(() => ({ j: null }));
  await sleep(5000);

  const d = await c.req(BASE + '/discount/' + encodeURIComponent(code) + '?redirect=/cart');
  await sleep(4000);
  const after = await getJson(c, BASE + '/cart.js', 'after-cart');
  const afterJ = after.j;
  const ar = await getJson(c, RATE_URL, 'after-rates').catch(() => ({ j: null }));
  await sleep(4000);

  const pick = (x) => x ? (x.shipping_rates || []).map((r) => ({ name: r.name, price: r.price, currency: r.currency })) : null;
  const self = (afterJ.discount_codes || []).filter((x) => String(x.code).toUpperCase() === code.toUpperCase());
  const res = {
    code, cart_subtotal_tested: subtotalLabel,
    add_status: add.status,
    discount_endpoint: { status: d.status, location: d.location },
    before: { total_price: beforeJ.total_price, item_count: beforeJ.item_count, discount_codes: beforeJ.discount_codes || [], rates: pick(br.j) },
    after: {
      total_price: afterJ.total_price, item_count: afterJ.item_count,
      discount_codes: afterJ.discount_codes || [],
      this_code: self, this_code_applicable: self.length ? self[0].applicable : 'not-in-list',
      cart_level_discount_applications: afterJ.cart_level_discount_applications,
      total_discount: afterJ.total_discount,
      rates: pick(ar.j),
    },
  };
  save('v3-discount-' + code + '-' + subtotalLabel + '.json', res);
  console.log(code, '@' + subtotalLabel, '| subtotal', beforeJ.total_price / 100, '->', afterJ.total_price / 100,
    '| this_code_applicable =', res.after.this_code_applicable,
    '| ship', JSON.stringify(pick(br.j)), '->', JSON.stringify(pick(ar.j)));
  return res;
}

(async () => {
  const j = JSON.parse(fs.readFileSync(path.join(OUT, 'raw-products-2026-11-15.json'), 'utf8'));
  const find = (price) => { for (const p of j.products) for (const v of p.variants) if (Math.abs(Number(v.price) - price) < 0.001 && v.available) return v.id; return null; };
  const v99 = find(9.9), v2560 = find(25.6);
  const which = process.argv[2];
  const results = [];
  if (which === 'testship') {
    results.push(await runCode('TESTSHIP', v2560, '25.60'));
    await sleep(8000);
    results.push(await runCode('ZZZINVALIDCONTROL9', v2560, '25.60'));
    save('v3-discount-summary-testship.json', { measuredAt: new Date().toISOString(), results });
  } else {
    results.push(await runCode('CT1FXZS2Y90X', v2560, '25.60'));
    save('v3-discount-summary-ct1.json', { measuredAt: new Date().toISOString(), results });
  }
})().catch((e) => console.log('ERR', e && e.message));
