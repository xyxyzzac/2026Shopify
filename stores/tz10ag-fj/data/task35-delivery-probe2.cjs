// task-35 v2: proper cart then probe delivery times for EU27+GB+US+CA
const fs = require('fs');
const BASE = 'https://glomyx.com';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const sleep = (ms) => new Promise(function(r){ setTimeout(r, ms); });
const COUNTRIES = [
  ['AT','1010','Wien'],['BE','1000','Brussels'],['BG','1000','Sofia'],['HR','10000','Zagreb'],
  ['CY','1010','Nicosia'],['CZ','11000','Prague'],['DE','10115','Berlin'],['DK','1000','Copenhagen'],
  ['EE','10111','Tallinn'],['ES','28001','Madrid'],['FI','00100','Helsinki'],['FR','75001','Paris'],
  ['GR','10558','Athens'],['HU','1011','Budapest'],['IE','D01 F5P2','Dublin'],['IT','00100','Rome'],
  ['LT','01100','Vilnius'],['LU','1011','Luxembourg'],['LV','1010','Riga'],['MT','1000','Valletta'],
  ['NL','1011 AB','Amsterdam'],['PL','00-001','Warsaw'],['PT','1000-001','Lisbon'],['RO','010011','Bucharest'],
  ['SE','111 20','Stockholm'],['SI','1000','Ljubljana'],['SK','811 01','Bratislava'],['GB','SW1A 1AA','London'],
  ['US','90001','Los Angeles','California'],['CA','M5H 2N2','Toronto','Ontario'],
];
let cookie = '';
function absorb(resp) { const setc = resp.headers.getSetCookie ? resp.headers.getSetCookie() : []; if (setc.length) cookie = setc.map(function(c){ return c.split(';')[0]; }).join('; '); }
async function fetchWithCookie(url, opts, tries) {
  opts = opts || {}; tries = tries || 6;
  for (let i = 1; i <= tries; i++) {
    const headers = Object.assign({ 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' }, opts.headers || {});
    if (cookie) headers['Cookie'] = cookie;
    let r; try { r = await fetch(url, { method: opts.method || 'GET', headers: headers, body: opts.body, redirect: 'manual' }); } catch (e) { await sleep(8000); continue; }
    absorb(r);
    const t = await r.text();
    if (r.status === 429 && i < tries) { console.log('  429 retry ' + i + ' ' + url); await sleep(18000); continue; }
    return { status: r.status, text: t };
  }
}
(async () => {
  const out = { probedAt: new Date().toISOString(), results: [] };
  await fetchWithCookie(BASE + '/');
  await sleep(2000);
  // add item until cart non-empty
  for (let attempt = 1; attempt <= 4; attempt++) {
    await fetchWithCookie(BASE + '/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, body: JSON.stringify({ id: 68123666153560, quantity: 1 }) });
    await sleep(2500);
    const cart = await fetchWithCookie(BASE + '/cart.js', { headers: { 'Accept': 'application/json' } });
    let cj = null; try { cj = JSON.parse(cart.text); } catch (e) {}
    if (cj && cj.item_count > 0) { out.cart = { total: cj.total_price, currency: cj.currency, item_count: cj.item_count }; break; }
    console.log('cart empty, retry add ' + attempt);
    await sleep(4000);
  }
  console.log('cart:', JSON.stringify(out.cart));
  if (!out.cart) { fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task35-delivery-times.json', JSON.stringify({ error: 'cart setup failed' }, null, 1)); process.exit(1); }
  for (const c of COUNTRIES) {
    await sleep(6000);
    let qs = '/cart/shipping_rates.json?shipping_address[country]=' + c[0] + '&shipping_address[zip]=' + encodeURIComponent(c[1]) + '&shipping_address[address1]=' + encodeURIComponent('1 Main Street') + '&shipping_address[city]=' + encodeURIComponent(c[2]);
    if (c[3]) qs += '&shipping_address[province]=' + encodeURIComponent(c[3]);
    const r = await fetchWithCookie(BASE + qs, { headers: { 'Accept': 'application/json' } });
    let p = null; try { p = JSON.parse(r.text); } catch (e) {}
    out.results.push({ country: c[0], status: r.status, rates: p && p.shipping_rates ? p.shipping_rates.map(function(x){ return { name: x.name, price: x.price, days: x.delivery_days, currency: x.currency }; }) : null });
    console.log(c[0] + ' ' + r.status + ' ' + JSON.stringify(out.results[out.results.length-1].rates));
    fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task35-delivery-times.json', JSON.stringify(out, null, 1));
  }
  console.log('DONE');
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });