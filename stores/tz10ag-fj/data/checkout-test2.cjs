const fs = require('fs');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const BASE = 'https://glomyx.com';
const sleep = (ms) => new Promise(function(r){ setTimeout(r, ms); });
let cookie = '';
async function req(url, opts, tries) {
  opts = opts || {}; tries = tries || 4;
  for (let i = 1; i <= tries; i++) {
    const headers = Object.assign({ 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' }, opts.headers || {});
    if (cookie) headers['Cookie'] = cookie;
    const r = await fetch(url, { method: opts.method || 'GET', headers: headers, body: opts.body, redirect: 'manual' });
    const setc = r.headers.getSetCookie ? r.headers.getSetCookie() : [];
    if (setc.length) cookie = setc.map(function(c){ return c.split(';')[0]; }).join('; ');
    const text = await r.text();
    if (r.status === 429 && i < tries) { console.log('  429 retry ' + i); await sleep(15000); continue; }
    return { url: url, status: r.status, location: r.headers.get('location'), text: text };
  }
}
(async () => {
  const out = { testedAt: new Date().toISOString(), results: [] };
  const root = await req(BASE + '/');
  console.log('root', root.status);
  await sleep(3000);
  // re-add to cart (cart may be new session; cookie persisted)
  const add = await req(BASE + '/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, body: JSON.stringify({ id: 68123666153560, quantity: 1 }) });
  console.log('cart-add', add.status);
  await sleep(3000);
  const cart = await req(BASE + '/cart.js', { headers: { 'Accept': 'application/json' } });
  let cj = null; try { cj = JSON.parse(cart.text); } catch (e) {}
  out.cart = cj ? { total: cj.total_price, currency: cj.currency, requires_shipping: cj.requires_shipping, item_count: cj.item_count } : cart.text.slice(0,200);
  console.log('cart:', JSON.stringify(out.cart));
  await sleep(3000);
  // full address US, then DE, then country-only variants
  const tests = [
    { label: 'US full', qs: '/cart/shipping_rates.json?shipping_address[country]=US&shipping_address[province]=California&shipping_address[zip]=90001&shipping_address[address1]=123+Main+St&shipping_address[city]=Los+Angeles' },
    { label: 'US country+zip', qs: '/cart/shipping_rates.json?shipping_address[country]=US&shipping_address[zip]=90001' },
    { label: 'DE full', qs: '/cart/shipping_rates.json?shipping_address[country]=DE&shipping_address[zip]=10115&shipping_address[address1]=Teststrasse+1&shipping_address[city]=Berlin' },
    { label: 'CA', qs: '/cart/shipping_rates.json?shipping_address[country]=CA&shipping_address[province]=Ontario&shipping_address[zip]=M5H+2N2' },
    { label: 'FR', qs: '/cart/shipping_rates.json?shipping_address[country]=FR&shipping_address[zip]=75001' },
    { label: 'NL', qs: '/cart/shipping_rates.json?shipping_address[country]=NL&shipping_address[zip]=1011' },
    { label: 'AU', qs: '/cart/shipping_rates.json?shipping_address[country]=AU&shipping_address[zip]=2000' },
    { label: 'JP', qs: '/cart/shipping_rates.json?shipping_address[country]=JP&shipping_address[zip]=100-0001' },
    { label: 'SG', qs: '/cart/shipping_rates.json?shipping_address[country]=SG&shipping_address[zip]=018956' },
    { label: 'NO', qs: '/cart/shipping_rates.json?shipping_address[country]=NO&shipping_address[zip]=0150' },
    { label: 'XX invalid', qs: '/cart/shipping_rates.json?shipping_address[country]=XX&shipping_address[zip]=12345' },
  ];
  for (const t of tests) {
    const r = await req(BASE + t.qs, { headers: { 'Accept': 'application/json' } });
    let parsed = null; try { parsed = JSON.parse(r.text); } catch (e) {}
    out.results.push({ label: t.label, status: r.status, rates: parsed && parsed.shipping_rates ? parsed.shipping_rates : null, raw: parsed ? undefined : r.text.slice(0, 220) });
    console.log(t.label + ': ' + JSON.stringify(out.results[out.results.length - 1]));
    await sleep(4000);
  }
  // checkout page again (fresh redirect chain, capture 403 body)
  const co = await req(BASE + '/checkout');
  out.checkout = { status: co.status, location: co.location, bodyHead: co.text.slice(0, 300) };
  if (co.status >= 300 && co.location) {
    await sleep(3000);
    const co2 = await req(co.location);
    out.checkout2 = { status: co2.status, bodyHead: co2.text.slice(0, 400) };
  }
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-checkout-test2.json', JSON.stringify(out, null, 1));
  console.log('SAVED');
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });