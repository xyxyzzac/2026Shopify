// L1 补测（CEO 要求证据链完整）：Atlantis 是否 422、SG 是否 6.99、IN 是否仍给费率
// 只读：加购物车 + 查运费，不下单不付款。带 429 退避，落独立文件名（不覆盖旧证据）
const fs = require('fs');
const path = require('path');
const OUT = __dirname;
const BASE = 'https://wardrobeclear.com';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-');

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
    'User-Agent': UA, 'Accept': 'application/json, text/html;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9', 'Cookie': j.header()
  }, opts.headers || {});
  const r = await fetch(url, Object.assign({}, opts, { headers, redirect: 'manual' }));
  j.absorb(r);
  return r;
}
async function withRetry(fn, label, tries = 3, waitMs = 15000) {
  for (let i = 0; i < tries; i++) {
    const r = await fn();
    if (r.status !== 429) return r;
    console.log(`  ${label}: 429，等 ${waitMs / 1000}s 重试 (${i + 1}/${tries})`);
    await sleep(waitMs);
  }
  return { status: 429, body: '429 after retries' };
}

(async () => {
  const out = { measuredAt: new Date().toISOString(), note: 'CEO 要求补证：Atlantis 422 / SG 6.99 / IN 费率', tests: [] };
  const cases = [
    { label: 'ZZ Atlantis（不存在的国家，验证端点是否校验国家）', country: 'Atlantis', province: 'Nowhere', zip: '00000' },
    { label: 'SG 新加坡', country: 'Singapore', province: 'Singapore', zip: '018989' },
    { label: 'IN 印度（31 国之外）', country: 'India', province: 'Maharashtra', zip: '400001' },
    { label: 'US 美国（对照组）', country: 'United States', province: 'California', zip: '90001' }
  ];
  for (const c of cases) {
    const j = jar();
    const add = await withRetry(async () => {
      const r = await req(j, `${BASE}/cart/add.js`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ items: [{ id: 67879858176233, quantity: 1 }] })
      });
      const t = await r.text();
      return { status: r.status, body: t.slice(0, 200) };
    }, c.label + ' add');
    await sleep(2000);
    const q = new URLSearchParams();
    q.set('shipping_address[country]', c.country);
    q.set('shipping_address[province]', c.province);
    q.set('shipping_address[zip]', c.zip);
    const rt = await withRetry(async () => {
      const r = await req(j, `${BASE}/cart/shipping_rates.json?${q.toString()}`, { headers: { 'Accept': 'application/json' } });
      const t = await r.text();
      let json = null; try { json = JSON.parse(t); } catch (e) { }
      return { status: r.status, json, raw: t.slice(0, 300) };
    }, c.label + ' rates');
    const arr = rt.json && rt.json.shipping_rates ? rt.json.shipping_rates : [];
    const rec = {
      label: c.label, country: c.country,
      addStatus: add.status, addBody: add.body,
      ratesStatus: rt.status, rateCount: arr.length,
      rates: arr.map(x => ({ name: x.name, price: x.price, currency: x.currency, days: x.delivery_days })),
      rawBody: rt.json ? undefined : rt.raw
    };
    out.tests.push(rec);
    console.log(`${c.label}: add=${rec.addStatus} rates=${rec.ratesStatus} count=${rec.rateCount} ` + (rec.rates.length ? JSON.stringify(rec.rates) : 'body=' + String(rt.raw || '').replace(/\s+/g, ' ').slice(0, 100)));
    await sleep(3000);
  }
  fs.writeFileSync(path.join(OUT, `l1-nonship-retest-${STAMP}.json`), JSON.stringify(out, null, 2), 'utf8');
  console.log('saved l1-nonship-retest-' + STAMP + '.json');
})().catch(e => { console.error(e); process.exit(1); });
