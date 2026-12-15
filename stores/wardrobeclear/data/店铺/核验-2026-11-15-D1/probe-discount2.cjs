// D1 折扣码复测 v2：每个码独立 cookie 会话，排掉码累积污染
// 只读：不下单、不付款、不提交结账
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
      if (r.status === 429 && a < tries - 1) { await sleep(20000 * (a + 1)); continue; }
      return { status: r.status, location: r.headers.get('location'), text };
    }
  }
  return { req, jar };
}

const RATE_URL = BASE + '/cart/shipping_rates.json?shipping_address[country]=United%20States&shipping_address[province]=California&shipping_address[zip]=90001';

async function runCode(code, variantId, subtotalLabel) {
  const c = makeClient();
  await c.req(BASE + '/cart/clear.js', { method: 'POST', headers: { Accept: 'application/json' } });
  await sleep(2000);
  const add = await c.req(BASE + '/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ items: [{ id: variantId, quantity: 1 }] }) });
  await sleep(2000);
  const before = await c.req(BASE + '/cart.js', { headers: { Accept: 'application/json' } });
  const beforeJ = JSON.parse(before.text);
  const beforeRates = await c.req(RATE_URL, { headers: { Accept: 'application/json' } });
  let bR = null; try { bR = JSON.parse(beforeRates.text); } catch (e) { }

  const d = await c.req(BASE + '/discount/' + encodeURIComponent(code) + '?redirect=/cart');
  await sleep(2000);
  const after = await c.req(BASE + '/cart.js', { headers: { Accept: 'application/json' } });
  const afterJ = JSON.parse(after.text);
  const afterRates = await c.req(RATE_URL, { headers: { Accept: 'application/json' } });
  let aR = null; try { aR = JSON.parse(afterRates.text); } catch (e) { }
  // 购物车页 HTML 里找主题级错误 banner
  const cartPage = await c.req(BASE + '/cart');
  const pageLines = (cartPage.text.match(/[^<>\n]{4,200}/g) || []).map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((l) => /discount|invalid|not valid|isn'?t|could not|expired|minimum|doesn'?t apply|unavailable/i.test(l));

  const pick = (x) => x ? (x.shipping_rates || []).map((r) => ({ name: r.name, price: r.price, currency: r.currency })) : null;
  const res = {
    code, cart_subtotal_tested: subtotalLabel,
    add_status: add.status,
    before: { total_price: beforeJ.total_price, item_count: beforeJ.item_count, discount_codes: beforeJ.discount_codes, rates: pick(bR) },
    discount_endpoint: { status: d.status, location: d.location },
    after: { total_price: afterJ.total_price, item_count: afterJ.item_count, discount_codes: afterJ.discount_codes, cart_level_discount_applications: afterJ.cart_level_discount_applications, rates: pick(aR) },
    cart_page_discount_signals: [...new Set(pageLines)].slice(0, 12),
  };
  save('v2-discount-' + code + '.json', res);
  console.log(code, '| subtotal', beforeJ.total_price / 100, '->', afterJ.total_price / 100,
    '| applicable:', JSON.stringify((afterJ.discount_codes || []).map((x) => x.code + ':' + x.applicable)),
    '| ship before', JSON.stringify(pick(bR)), '-> after', JSON.stringify(pick(aR)));
  console.log('   page signals:', JSON.stringify(res.cart_page_discount_signals));
  return res;
}

(async () => {
  const j = JSON.parse(fs.readFileSync(path.join(OUT, 'raw-products-2026-11-15.json'), 'utf8'));
  const find = (price) => { for (const p of j.products) for (const v of p.variants) if (Math.abs(Number(v.price) - price) < 0.001 && v.available) return v.id; return null; };
  const v99 = find(9.9), v2560 = find(25.6);
  const results = [];
  // CT1FXZS2Y90X：在 $9.90 与 $25.60 两个购物车上各测一次（看是否只抵商品、是否盖运）
  results.push(await runCode('CT1FXZS2Y90X', v99, '9.90'));
  await sleep(6000);
  results.push(await runCode('CT1FXZS2Y90X', v2560, '25.60'));
  await sleep(6000);
  // TESTSHIP：免运码，必须在有运费（<$30）的购物车上测
  results.push(await runCode('TESTSHIP', v2560, '25.60'));
  await sleep(6000);
  // 对照：乱码
  results.push(await runCode('ZZZINVALIDCONTROL9', v2560, '25.60'));
  save('v2-discount-summary.json', { measuredAt: new Date().toISOString(), results });
})().catch((e) => console.log('ERR', e && e.message, e && e.stack));
