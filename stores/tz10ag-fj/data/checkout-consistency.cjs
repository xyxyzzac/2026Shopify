const fs = require('fs');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const BASE = 'https://glomyx.com';
const sleep = (ms) => new Promise(function(r){ setTimeout(r, ms); });
let cookie = '';
async function req(url, opts, tries) {
  opts = opts || {}; tries = tries || 5;
  for (let i = 1; i <= tries; i++) {
    const headers = Object.assign({ 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' }, opts.headers || {});
    if (cookie) headers['Cookie'] = cookie;
    const r = await fetch(url, { method: opts.method || 'GET', headers: headers, body: opts.body, redirect: 'manual' });
    const setc = r.headers.getSetCookie ? r.headers.getSetCookie() : [];
    if (setc.length) cookie = setc.map(function(c){ return c.split(';')[0]; }).join('; ');
    const text = await r.text();
    if (r.status === 429 && i < tries) { console.log('  429 retry ' + i + ' for ' + url); await sleep(20000); continue; }
    return { status: r.status, location: r.headers.get('location'), text: text };
  }
}
function addr(country, zip, addr1, city, province) {
  let qs = '/cart/shipping_rates.json?shipping_address[country]=' + country + '&shipping_address[zip]=' + encodeURIComponent(zip) + '&shipping_address[address1]=' + encodeURIComponent(addr1) + '&shipping_address[city]=' + encodeURIComponent(city);
  if (province) qs += '&shipping_address[province]=' + encodeURIComponent(province);
  return qs;
}
(async () => {
  const out = { runs: [] };
  const root = await req(BASE + '/'); console.log('root', root.status); await sleep(3000);
  const cases = [
    { label: 'cartA 28.98', variant: 68123666153560, total: 2898 },
    { label: 'cartB 49.95', variant: 68123629748312, total: 4995 },
  ];
  for (const c of cases) {
    await req(BASE + '/cart/clear.js', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: '{}' });
    await sleep(3000);
    const add = await req(BASE + '/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, body: JSON.stringify({ id: c.variant, quantity: 1 }) });
    await sleep(3000);
    const cj = JSON.parse((await req(BASE + '/cart.js', { headers: { 'Accept': 'application/json' } })).text);
    const rec = { label: c.label, cartTotal: cj.total_price, currency: cj.currency, rates: {} };
    for (const [country, zip, addr1, city, province] of [['US','90001','123 Main St','Los Angeles','California'],['DE','10115','Teststrasse 1','Berlin',''],['GB','SW1A 1AA','1 Downing St','London','']]) {
      const r = await req(BASE + addr(country, zip, addr1, city, province), { headers: { 'Accept': 'application/json' } });
      let p = null; try { p = JSON.parse(r.text); } catch (e) {}
      rec.rates[country] = { status: r.status, rates: p && p.shipping_rates ? p.shipping_rates.map(function(x){ return { name: x.name, price: x.price, days: x.delivery_days, currency: x.currency }; }) : r.text.slice(0, 120) };
      console.log(c.label + ' ' + country + ': ' + JSON.stringify(rec.rates[country]));
      await sleep(6000);
    }
    out.runs.push(rec);
    await sleep(3000);
  }
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-checkout-consistency.json', JSON.stringify(out, null, 1));
  console.log('SAVED consistency');
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });