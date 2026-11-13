const fs = require('fs');
const BASE = 'https://glomyx.com';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const sleep = (ms) => new Promise(function(r){ setTimeout(r, ms); });
let cookie = '';
async function fw(url, opts, tries) {
  opts = opts || {}; tries = tries || 5;
  for (let i = 1; i <= tries; i++) {
    const headers = Object.assign({ 'User-Agent': UA, 'Accept': 'application/json' }, opts.headers || {});
    if (cookie) headers['Cookie'] = cookie;
    let r; try { r = await fetch(url, { method: opts.method || 'GET', headers: headers, body: opts.body, redirect: 'manual' }); } catch (e) { await sleep(8000); continue; }
    const setc = r.headers.getSetCookie ? r.headers.getSetCookie() : [];
    if (setc.length) cookie = setc.map(function(c){ return c.split(';')[0]; }).join('; ');
    const t = await r.text();
    if (r.status === 429 && i < tries) { await sleep(18000); continue; }
    return { status: r.status, text: t };
  }
}
(async () => {
  const out = { at: new Date().toISOString(), tests: [] };
  await fw(BASE + '/'); await sleep(2000);
  const add = await fw(BASE + '/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, body: JSON.stringify({ id: 68123666153560, quantity: 1 }) });
  await sleep(2500);
  const cart = JSON.parse((await fw(BASE + '/cart.js', { headers: { 'Accept': 'application/json' } })).text);
  out.cart = { total: cart.total_price, item_count: cart.item_count };
  const tests = [
    ['ES','28001','Madrid'], ['ES','08001','Barcelona','Barcelona'],
    ['IE','D01 F5P2','Dublin'], ['IE','D02 X285','Dublin'],
    ['IT','00100','Rome','Rome'], ['IT','20121','Milan','Milan'],
    ['PT','1000-001','Lisbon'], ['PT','4000-001','Porto'],
    ['BG','1000','Sofia'], ['HR','10000','Zagreb'], ['CY','1010','Nicosia'], ['EE','10111','Tallinn'],
    ['GR','10558','Athens'], ['HU','1011','Budapest'], ['LT','01100','Vilnius'], ['LU','1011','Luxembourg'],
    ['LV','1010','Riga'], ['MT','1000','Valletta'], ['RO','010011','Bucharest'], ['SI','1000','Ljubljana'], ['SK','811 01','Bratislava'],
  ];
  for (const t of tests) {
    await sleep(5500);
    let qs = '/cart/shipping_rates.json?shipping_address[country]=' + t[0] + '&shipping_address[zip]=' + encodeURIComponent(t[1]) + '&shipping_address[address1]=' + encodeURIComponent('1 Main Street') + '&shipping_address[city]=' + encodeURIComponent(t[2]);
    if (t[3]) qs += '&shipping_address[province]=' + encodeURIComponent(t[3]);
    const r = await fw(BASE + qs);
    let p = null; try { p = JSON.parse(r.text); } catch (e) {}
    out.tests.push({ country: t[0], zip: t[1], status: r.status, rates: p && p.shipping_rates ? p.shipping_rates.map(function(x){ return { name: x.name, price: x.price, days: x.delivery_days }; }) : null, raw: p ? undefined : r.text.slice(0, 200) });
    console.log(t[0], t[1], r.status, '|', p ? JSON.stringify(out.tests[out.tests.length-1].rates) : r.text.slice(0,120));
  }
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task35-delivery-422-detail.json', JSON.stringify(out, null, 1));
  console.log('DONE');
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });