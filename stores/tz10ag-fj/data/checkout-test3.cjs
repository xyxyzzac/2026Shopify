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
  const out = { testedAt: new Date().toISOString(), note: 'second cart: higher priced item to test free-shipping threshold' };
  const root = await req(BASE + '/'); console.log('root', root.status); await sleep(3000);
  const clear = await req(BASE + '/cart/clear.js', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: '{}' });
  console.log('clear', clear.status); await sleep(3000);
  const add = await req(BASE + '/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, body: JSON.stringify({ id: 68123629748312, quantity: 1 }) });
  console.log('add 49.95', add.status); await sleep(3000);
  const cart = await req(BASE + '/cart.js', { headers: { 'Accept': 'application/json' } });
  let cj = null; try { cj = JSON.parse(cart.text); } catch (e) {}
  out.cart = cj ? { total: cj.total_price, currency: cj.currency, items: cj.items.map(function(i){ return { title: i.title, price: i.price }; }) } : cart.text.slice(0,200);
  console.log('cart:', JSON.stringify(out.cart)); await sleep(3000);
  const tests = [
    ['US','California','90001','123 Main St','Los Angeles'],
    ['DE','','10115','Teststrasse 1','Berlin'],
    ['GB','','SW1A 1AA','1 Downing St','London'],
    ['NL','','1011 AB','Damrak 1','Amsterdam'],
    ['AU','New South Wales','2000','1 George St','Sydney'],
    ['JP','Tokyo','100-0001','1-1 Chiyoda','Tokyo'],
    ['BR','SP','01001-000','Rua Teste 1','Sao Paulo'],
    ['ZA','','8001','1 Long St','Cape Town'],
    ['CH','','8001','Bahnhofstrasse 1','Zurich'],
    ['CA','Ontario','M5H 2N2','1 King St W','Toronto'],
    ['SG','','018956','1 Raffles Place','Singapore'],
  ];
  out.rates = [];
  for (const t of tests) {
    const qs = '/cart/shipping_rates.json?shipping_address[country]=' + t[0] + '&shipping_address[zip]=' + encodeURIComponent(t[2]) + '&shipping_address[address1]=' + encodeURIComponent(t[3]) + '&shipping_address[city]=' + encodeURIComponent(t[4]) + (t[1] ? '&shipping_address[province]=' + encodeURIComponent(t[1]) : '');
    const r = await req(BASE + qs, { headers: { 'Accept': 'application/json' } });
    let parsed = null; try { parsed = JSON.parse(r.text); } catch (e) {}
    out.rates.push({ country: t[0], status: r.status, rates: parsed && parsed.shipping_rates ? parsed.shipping_rates.map(function(x){ return { name: x.name, price: x.price, days: x.delivery_days, currency: x.currency }; }) : null, raw: parsed ? undefined : r.text.slice(0, 160) });
    console.log(t[0] + ': ' + JSON.stringify(out.rates[out.rates.length - 1]));
    await sleep(5000);
  }
  // checkout with full browser headers
  await sleep(3000);
  const co = await req(BASE + '/checkout', { headers: { 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8', 'Upgrade-Insecure-Requests': '1', 'Sec-Fetch-Dest': 'document', 'Sec-Fetch-Mode': 'navigate', 'Sec-Fetch-Site': 'none', 'Sec-Fetch-User': '?1' } });
  out.checkout = { status: co.status, location: co.location, bodyHead: co.text.slice(0, 500) };
  if (co.location) { await sleep(3000); const co2 = await req(co.location, { headers: { 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'Sec-Fetch-Dest': 'document', 'Sec-Fetch-Mode': 'navigate' } }); out.checkout2 = { status: co2.status, len: co2.text.length, bodyHead: co2.text.slice(0, 500) }; }
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-checkout-test3.json', JSON.stringify(out, null, 1));
  console.log('checkout:', JSON.stringify({ c1: out.checkout, c2: out.checkout2 }).slice(0, 1200));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });