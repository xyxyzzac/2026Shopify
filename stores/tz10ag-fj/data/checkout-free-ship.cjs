const fs = require('fs');
const sleep = (ms) => new Promise(function(r){ setTimeout(r, ms); });
const BASE = 'https://glomyx.com';
let cookie = '';
async function req(url, opts, tries) {
  opts = opts || {}; tries = tries || 5;
  for (let i = 1; i <= tries; i++) {
    const headers = Object.assign({ 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36' }, opts.headers || {});
    if (cookie) headers['Cookie'] = cookie;
    let r; try { r = await fetch(url, { method: opts.method || 'GET', headers: headers, body: opts.body, redirect: 'manual' }); } catch (e) { if (i<tries){await sleep(10000); continue;} throw e; }
    const setc = r.headers.getSetCookie ? r.headers.getSetCookie() : [];
    if (setc.length) cookie = setc.map(function(c){ return c.split(';')[0]; }).join('; ');
    const text = await r.text();
    if (r.status === 429 && i < tries) { console.log('429 retry'); await sleep(18000); continue; }
    return { status: r.status, text: text };
  }
}
(async () => {
  const out = {};
  await req(BASE + '/'); console.log('root ok'); await sleep(3000);
  await req(BASE + '/cart/clear.js', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: '{}' }); await sleep(3000);
  const add = await req(BASE + '/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, body: JSON.stringify({ id: 68123629748312, quantity: 1 }) });
  console.log('add', add.status); await sleep(4000);
  const cj = JSON.parse((await req(BASE + '/cart.js', { headers: { 'Accept': 'application/json' } })).text);
  out.cart = { total: cj.total_price, currency: cj.currency };
  console.log('cart', JSON.stringify(out.cart)); await sleep(5000);
  const de = await req(BASE + '/cart/shipping_rates.json?shipping_address[country]=DE&shipping_address[zip]=10115&shipping_address[address1]=Teststrasse+1&shipping_address[city]=Berlin', { headers: { 'Accept': 'application/json' } });
  let dj = null; try { dj = JSON.parse(de.text); } catch (e) {}
  out.de = { status: de.status, rates: dj ? dj.shipping_rates : de.text.slice(0,200) };
  console.log('DE 49.95:', JSON.stringify(out.de)); await sleep(8000);
  const us = await req(BASE + '/cart/shipping_rates.json?shipping_address[country]=US&shipping_address[zip]=90001&shipping_address[address1]=123+Main+St&shipping_address[city]=Los+Angeles&shipping_address[province]=California', { headers: { 'Accept': 'application/json' } });
  let uj = null; try { uj = JSON.parse(us.text); } catch (e) {}
  out.us = { status: us.status, rates: uj ? uj.shipping_rates : us.text.slice(0,200) };
  console.log('US 49.95:', JSON.stringify(out.us));
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-checkout-free-ship.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });