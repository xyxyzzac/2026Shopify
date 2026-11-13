const fs = require('fs');
const sleep = (ms) => new Promise(function(r){ setTimeout(r, ms); });
const BASE = 'https://glomyx.com';
const results = { testedAt: new Date().toISOString(), steps: [] };
let cookie = '';
async function req(url, opts, tries) {
  opts = opts || {}; tries = tries || 4;
  for (let i = 1; i <= tries; i++) {
    const headers = Object.assign({ 'User-Agent': opts.ua || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36', 'Accept-Language': 'en-US,en;q=0.9' }, opts.headers || {});
    if (cookie) headers['Cookie'] = cookie;
    let r;
    try { r = await fetch(url, { method: opts.method || 'GET', headers: headers, body: opts.body, redirect: 'manual' }); }
    catch (e) { if (i < tries) { console.log('  fetch error retry ' + i); await sleep(12000); continue; } throw e; }
    const setc = r.headers.getSetCookie ? r.headers.getSetCookie() : [];
    if (setc.length) cookie = setc.map(function(c){ return c.split(';')[0]; }).join('; ');
    const text = await r.text();
    if (r.status === 429 && i < tries) { console.log('  429 retry ' + i); await sleep(18000); continue; }
    return { status: r.status, location: r.headers.get('location'), text: text };
  }
}
(async () => {
  const root = await req(BASE + '/'); results.steps.push({ step: 'root', status: root.status }); console.log('root', root.status);
  await sleep(4000);
  const add = await req(BASE + '/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, body: JSON.stringify({ id: 68123666153560, quantity: 1 }) });
  results.steps.push({ step: 'cart-add', status: add.status }); console.log('cart-add', add.status);
  await sleep(4000);
  const cj = JSON.parse((await req(BASE + '/cart.js', { headers: { 'Accept': 'application/json' } })).text);
  results.cart = { total: cj.total_price, currency: cj.currency, items: cj.items.map(function(i){ return { title: i.title, price: i.price }; }) };
  console.log('cart', JSON.stringify(results.cart));
  await sleep(4000);
  const us = await req(BASE + '/cart/shipping_rates.json?shipping_address[country]=US&shipping_address[zip]=90001&shipping_address[address1]=123+Main+St&shipping_address[city]=Los+Angeles&shipping_address[province]=California', { headers: { 'Accept': 'application/json' } });
  let usj = null; try { usj = JSON.parse(us.text); } catch (e) {}
  results.us = { status: us.status, rates: usj ? usj.shipping_rates.map(function(x){ return { name: x.name, price: x.price, days: x.delivery_days, currency: x.currency }; }) : us.text.slice(0, 200) };
  console.log('US:', JSON.stringify(results.us));
  await sleep(10000);
  const de = await req(BASE + '/cart/shipping_rates.json?shipping_address[country]=DE&shipping_address[zip]=10115&shipping_address[address1]=Teststrasse+1&shipping_address[city]=Berlin', { headers: { 'Accept': 'application/json' } });
  let dej = null; try { dej = JSON.parse(de.text); } catch (e) {}
  results.de = { status: de.status, rates: dej ? dej.shipping_rates.map(function(x){ return { name: x.name, price: x.price, days: x.delivery_days, currency: x.currency }; }) : de.text.slice(0, 200) };
  console.log('DE:', JSON.stringify(results.de));
  await sleep(8000);
  // checkout page: try normal and googlebot UA
  const co = await req(BASE + '/checkout');
  results.checkout = { status: co.status, location: co.location };
  console.log('checkout', co.status, co.location);
  if (co.location) {
    await sleep(4000);
    const co2 = await req(co.location, { headers: { 'Accept': 'text/html,application/xhtml+xml' } });
    results.checkoutPage = { status: co2.status, len: co2.text.length, bodyHead: co2.text.slice(0, 300) };
    console.log('checkout page:', JSON.stringify(results.checkoutPage));
    await sleep(4000);
    const co3 = await req(co.location, { ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', headers: { 'Accept': 'text/html,application/xhtml+xml' } });
    results.checkoutPageGooglebot = { status: co3.status, len: co3.text.length, bodyHead: co3.text.slice(0, 300) };
    console.log('checkout googlebot:', JSON.stringify(results.checkoutPageGooglebot));
  }
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-checkout-final.json', JSON.stringify(results, null, 1));
  console.log('SAVED q-checkout-final.json');
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });