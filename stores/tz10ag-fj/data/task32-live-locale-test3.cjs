const fs = require('fs');
const BASE = 'https://glomyx.com';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const sleep = (ms) => new Promise(function(r){ setTimeout(r, ms); });
let cookie = '';
async function req(url, tries) {
  tries = tries || 6;
  for (let i = 1; i <= tries; i++) {
    const headers = { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml', 'Accept-Language': 'en-US,en;q=0.9' };
    if (cookie) headers['Cookie'] = cookie;
    let r; try { r = await fetch(url, { headers: headers, redirect: 'manual' }); } catch (e) { await sleep(10000); continue; }
    const setc = r.headers.getSetCookie ? r.headers.getSetCookie() : [];
    if (setc.length) cookie = setc.map(function(c){ return c.split(';')[0]; }).join('; ');
    const t = await r.text();
    if (r.status === 429 && i < tries) { console.log('429 retry ' + i); await sleep(20000); continue; }
    return { status: r.status, text: t, location: r.headers.get('location') };
  }
}
(async () => {
  const out = {};
  const root = await req(BASE + '/'); console.log('root', root.status); await sleep(5000);
  const prod = await req(BASE + '/products/glomyx-e2-84-a2-christmas-light');
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task32-live-product.html', prod.text, 'utf8');
  const html = prod.text;
  // find hdt-languages blocks context
  let idx = html.indexOf('hdt-languages');
  out.langCtx = idx >= 0 ? html.slice(Math.max(0, idx - 500), idx + 1500).replace(/\s+/g, ' ') : null;
  idx = html.indexOf('popover-languages');
  out.popoverCtx = idx >= 0 ? html.slice(Math.max(0, idx - 300), idx + 800).replace(/\s+/g, ' ') : null;
  // search for locale-ish data
  out.localeConfig = (html.match(/Shopify\.locale[^;]{0,200}/) || [])[0] || null;
  out.langDataMatches = (html.match(/"locale[s]?"[^}]{0,300}/) || []).slice(0, 3);
  out.demo = (html.match(/['"]available_languages['"][^}]{0,300}/) || [])[0] || null;
  // test url patterns quickly (spaced)
  const patterns = ['/de', '/de-de', '/de-de/products/glomyx-e2-84-a2-christmas-light', '/products/glomyx-e2-84-a2-christmas-light?locale=de', '/en-de'];
  out.urlTests = [];
  for (const p of patterns) {
    await sleep(5000);
    const r = await req(BASE + p);
    out.urlTests.push({ path: p, status: r.status, loc: r.location, len: r.text.length });
    console.log(p, r.status, r.location, r.text.length);
  }
  console.log('langCtx:', (out.langCtx || '').slice(0, 800));
  console.log('popoverCtx:', (out.popoverCtx || '').slice(0, 500));
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task32-live-locale-test3.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });