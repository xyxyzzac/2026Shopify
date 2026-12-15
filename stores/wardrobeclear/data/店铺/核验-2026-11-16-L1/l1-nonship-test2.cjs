// L1 补充证据 2：`/cart/shipping_rates.json` 到底认不认传入的国家？用「不存在的国家」做对照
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
    'User-Agent': UA, 'Accept': 'application/json, text/html;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9', 'Cookie': j.header()
  }, opts.headers || {});
  const r = await fetch(url, Object.assign({}, opts, { headers, redirect: 'manual' }));
  j.absorb(r);
  return r;
}

(async () => {
  const out = { measuredAt: new Date().toISOString(), tests: [] };
  const cases = [
    { label: 'ZZ Atlantis（故意写一个不存在的国家）', country: 'Atlantis', province: 'Nowhere', zip: '00000' },
    { label: 'SG 新加坡（Domestic 唯一国家）', country: 'Singapore', province: 'Singapore', zip: '018989' },
    { label: 'IN 印度（31 国外）', country: 'India', province: 'Maharashtra', zip: '400001' },
    { label: 'US 美国（31 国内）', country: 'United States', province: 'California', zip: '90001' },
    { label: 'XX 传 ISO 代码 IN 而不是国家名', country: 'IN', province: 'Maharashtra', zip: '400001' }
  ];
  for (const c of cases) {
    const j = jar();
    const a = await req(j, `${BASE}/cart/add.js`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ items: [{ id: 67879858176233, quantity: 1 }] })
    });
    const at = await a.text();
    await sleep(800);
    let cart = { currency: 'USD(from rates)', country: undefined };
    const q = new URLSearchParams();
    q.set('shipping_address[country]', c.country);
    q.set('shipping_address[province]', c.province);
    q.set('shipping_address[zip]', c.zip);
    const r = await req(j, `${BASE}/cart/shipping_rates.json?${q.toString()}`, { headers: { 'Accept': 'application/json' } });
    const t = await r.text();
    let json = null; try { json = JSON.parse(t); } catch (e) { }
    const arr = json && json.shipping_rates ? json.shipping_rates : [];
    const rec = {
      label: c.label, addStatus: a.status, addBody: at.slice(0, 120),
      cartCurrency: cart.currency, cartCountry: cart.country,
      cartTotal: cart.total_price,
      ratesStatus: r.status, rateCount: arr.length,
      rates: arr.map(x => ({ name: x.name, price: x.price, currency: x.currency, days: x.delivery_days })),
      raw: json ? undefined : t.slice(0, 200)
    };
    out.tests.push(rec);
    console.log(`${c.label}: rates=${r.status} count=${rec.rateCount} cartCcy=${cart.currency} cartCountry=${cart.country} ` + (arr.length ? JSON.stringify(rec.rates) : (rec.raw || '').replace(/\s+/g, ' ').slice(0, 120)));
    await sleep(2500);
  }
  fs.writeFileSync(path.join(OUT, 'l1-nonship-test2.json'), JSON.stringify(out, null, 2), 'utf8');
})().catch(e => { console.error(e); process.exit(1); });
