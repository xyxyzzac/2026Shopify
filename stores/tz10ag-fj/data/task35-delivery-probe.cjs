// task-35: probe actual country-level delivery times for EU27+UK+US+CA via /cart/shipping_rates.json
const fs = require('fs');
const BASE = 'https://glomyx.com';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const sleep = (ms) => new Promise(function(r){ setTimeout(r, ms); });
const COUNTRIES = [
  ['AT','1010','Wien','Europe'],['BE','1000','Brussels','Europe'],['BG','1000','Sofia','Europe'],['HR','10000','Zagreb','Europe'],
  ['CY','1010','Nicosia','Europe'],['CZ','11000','Prague','Europe'],['DE','10115','Berlin','Europe'],['DK','1000','Copenhagen','Europe'],
  ['EE','10111','Tallinn','Europe'],['ES','28001','Madrid','Europe'],['FI','00100','Helsinki','Europe'],['FR','75001','Paris','Europe'],
  ['GR','10558','Athens','Europe'],['HU','1011','Budapest','Europe'],['IE','D01 F5P2','Dublin','Europe'],['IT','00100','Rome','Europe'],
  ['LT','01100','Vilnius','Europe'],['LU','1011','Luxembourg','Europe'],['LV','1010','Riga','Europe'],['MT','1000','Valletta','Europe'],
  ['NL','1011 AB','Amsterdam','Europe'],['PL','00-001','Warsaw','Europe'],['PT','1000-001','Lisbon','Europe'],['RO','010011','Bucharest','Europe'],
  ['SE','111 20','Stockholm','Europe'],['SI','1000','Ljubljana','Europe'],['SK','811 01','Bratislava','Europe'],['GB','SW1A 1AA','London','Europe'],
  ['US','90001','Los Angeles','NorthAmerica','California'],['CA','M5H 2N2','Toronto','NorthAmerica','Ontario'],
];
let cookie = '';
async function req(url, tries) {
  tries = tries || 5;
  for (let i = 1; i <= tries; i++) {
    const headers = { 'User-Agent': UA, 'Accept': 'application/json', 'Accept-Language': 'en-US,en;q=0.9' };
    if (cookie) headers['Cookie'] = cookie;
    let r; try { r = await fetch(url, { headers: headers, redirect: 'manual' }); } catch (e) { await sleep(8000); continue; }
    const setc = r.headers.getSetCookie ? r.headers.getSetCookie() : [];
    if (setc.length) cookie = setc.map(function(c){ return c.split(';')[0]; }).join('; ');
    const t = await r.text();
    if (r.status === 429 && i < tries) { console.log('  429 ' + url + ' retry ' + i); await sleep(20000); continue; }
    return { status: r.status, text: t };
  }
}
(async () => {
  const out = { probedAt: new Date().toISOString(), cart: null, results: [] };
  const root = await fetch(BASE + '/', { headers: { 'User-Agent': UA } });
  await root.text();
  const setc = root.headers.getSetCookie ? root.headers.getSetCookie() : [];
  cookie = setc.map(function(c){ return c.split(';')[0]; }).join('; ');
  await sleep(3000);
  const add = await req(BASE + '/cart/add.js', 3).catch(function(){ return null; });
  // add via POST is needed; our req is GET only -> do manual POST
  const addResp = await fetch(BASE + '/cart/add.js', { method: 'POST', headers: { 'User-Agent': UA, 'Content-Type': 'application/json', 'Accept': 'application/json', 'Cookie': cookie }, body: JSON.stringify({ id: 68123666153560, quantity: 1 }) });
  await addResp.text();
  await sleep(3000);
  const cartResp = await fetch(BASE + '/cart.js', { headers: { 'User-Agent': UA, 'Accept': 'application/json', 'Cookie': cookie } });
  const cart = JSON.parse(await cartResp.text());
  out.cart = { total: cart.total_price, currency: cart.currency, items: cart.items.length };
  console.log('cart', JSON.stringify(out.cart));
  for (const c of COUNTRIES) {
    await sleep(6000);
    let qs = '/cart/shipping_rates.json?shipping_address[country]=' + c[0] + '&shipping_address[zip]=' + encodeURIComponent(c[1]) + '&shipping_address[address1]=' + encodeURIComponent('1 Main Street') + '&shipping_address[city]=' + encodeURIComponent(c[2]);
    if (c[4]) qs += '&shipping_address[province]=' + encodeURIComponent(c[4]);
    const r = await req(BASE + qs);
    let p = null; try { p = JSON.parse(r.text); } catch (e) {}
    const rec = { country: c[0], region: c[3], status: r.status, rates: p && p.shipping_rates ? p.shipping_rates.map(function(x){ return { name: x.name, price: x.price, days: x.delivery_days, currency: x.currency }; }) : null };
    out.results.push(rec);
    console.log(c[0] + ' status=' + r.status + ' ' + JSON.stringify(rec.rates));
  }
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task35-delivery-times.json', JSON.stringify(out, null, 1));
  console.log('DONE ' + out.results.length + ' countries');
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });