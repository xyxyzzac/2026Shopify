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
  const out = [];
  await fw(BASE + '/'); await sleep(2000);
  await fw(BASE + '/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, body: JSON.stringify({ id: 68123666153560, quantity: 1 }) });
  await sleep(2500);
  const tests = [['ES','28001','Madrid'],['IT','00100','Rome'],['BG','1000','Sofia'],['IE','D01 F5P2','Dublin'],['DE','10115','Berlin']];
  for (const t of tests) {
    await sleep(6000);
    const qs = '/cart/shipping_rates.json?shipping_address[country]=' + t[0] + '&shipping_address[zip]=' + encodeURIComponent(t[1]) + '&shipping_address[address1]=' + encodeURIComponent('1 Main Street') + '&shipping_address[city]=' + encodeURIComponent(t[2]);
    const r = await fw(BASE + qs);
    out.push({ country: t[0], zip: t[1], status: r.status, body: r.text.slice(0, 300) });
    console.log(t[0], r.status, r.text.slice(0, 240));
  }
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task35-422-raw.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });