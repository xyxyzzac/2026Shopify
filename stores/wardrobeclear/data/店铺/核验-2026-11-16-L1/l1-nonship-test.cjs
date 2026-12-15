// L1 补充证据：31 国以外访客（印度）能否结账？——只读，只加购物车、只查运费，不下单不付款
const fs = require('fs');
const path = require('path');
const OUT = __dirname;
const BASE = 'https://wardrobeclear.com';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function jar() {
  let cookies = [];
  return {
    header() { return cookies.join('; '); },
    absorb(r) {
      let sc = [];
      if (typeof r.headers.getSetCookie === 'function') sc = r.headers.getSetCookie();
      else if (r.headers.get('set-cookie')) sc = [r.headers.get('set-cookie')];
      for (const c of sc) {
        const kv = String(c).split(';')[0];
        const k = kv.split('=')[0];
        cookies = cookies.filter(x => x.split('=')[0] !== k);
        cookies.push(kv);
      }
    }
  };
}

async function req(j, url, opts = {}) {
  const headers = Object.assign({
    'User-Agent': UA,
    'Accept': 'application/json, text/html;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Cookie': j.header()
  }, opts.headers || {});
  const r = await fetch(url, Object.assign({}, opts, { headers, redirect: 'manual' }));
  j.absorb(r);
  return r;
}

async function addToCart(j, variantId) {
  const r = await req(j, `${BASE}/cart/add.js`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ items: [{ id: variantId, quantity: 1 }] })
  });
  const t = await r.text();
  return { status: r.status, body: t.slice(0, 300) };
}

async function rates(j, country, province, zip) {
  const q = new URLSearchParams();
  q.set('shipping_address[country]', country);
  if (province) q.set('shipping_address[province]', province);
  if (zip) q.set('shipping_address[zip]', zip);
  const r = await req(j, `${BASE}/cart/shipping_rates.json?${q.toString()}`, { headers: { 'Accept': 'application/json' } });
  const t = await r.text();
  let json = null; try { json = JSON.parse(t); } catch (e) { }
  return { status: r.status, bytes: Buffer.byteLength(t, 'utf8'), json, raw: t.slice(0, 400) };
}

(async () => {
  const cases = [
    { key: 'IN 印度（31 国外）', country: 'India', province: 'Maharashtra', zip: '400001' },
    { key: 'US 美国（31 国内）', country: 'United States', province: 'California', zip: '90001' },
    { key: 'DE 德国（31 国内）', country: 'Germany', province: 'Berlin', zip: '10115' },
    { key: 'JP 日本（31 国外）', country: 'Japan', province: 'Tokyo', zip: '100-0001' },
    { key: 'AE 阿联酋（31 国外）', country: 'United Arab Emirates', province: 'Dubai', zip: '00000' }
  ];
  const summary = { measuredAt: new Date().toISOString(), variant: 67879858176233, cases: [] };
  for (const c of cases) {
    const j = jar();
    const add = await addToCart(j, summary.variant);
    await sleep(400);
    const rt = await rates(j, c.country, c.province, c.zip);
    const ratesArr = rt.json && rt.json.shipping_rates ? rt.json.shipping_rates : [];
    const rec = {
      key: c.key, country: c.country,
      addStatus: add.status,
      ratesStatus: rt.status, bytes: rt.bytes,
      rateCount: Array.isArray(ratesArr) ? ratesArr.length : 0,
      rates: (Array.isArray(ratesArr) ? ratesArr : []).map(r => ({ name: r.name, price: r.price, currency: r.currency, days: r.delivery_days })),
      rawBody: rt.json ? undefined : rt.raw
    };
    summary.cases.push(rec);
    console.log(`${c.key}: add=${add.status} rates=${rt.status} count=${rec.rateCount} ` + (rec.rates.length ? JSON.stringify(rec.rates) : 'body=' + (rt.raw || '').slice(0, 120)));
    await sleep(1200);
  }
  fs.writeFileSync(path.join(OUT, 'l1-nonship-test.json'), JSON.stringify(summary, null, 2), 'utf8');
})().catch(e => { console.error(e); process.exit(1); });
