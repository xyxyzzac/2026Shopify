const fs = require('fs');
const BASE = 'https://glomyx.com';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const sleep = (ms) => new Promise(function(r){ setTimeout(r, ms); });
let cookie = '';
async function req(url, tries) {
  tries = tries || 5;
  for (let i = 1; i <= tries; i++) {
    const headers = { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml', 'Accept-Language': 'en-US,en;q=0.9' };
    if (cookie) headers['Cookie'] = cookie;
    let r; try { r = await fetch(url, { headers: headers, redirect: 'manual' }); } catch (e) { await sleep(8000); continue; }
    const setc = r.headers.getSetCookie ? r.headers.getSetCookie() : [];
    if (setc.length) cookie = setc.map(function(c){ return c.split(';')[0]; }).join('; ');
    const t = await r.text();
    if (r.status === 429 && i < tries) { console.log('429 retry ' + i); await sleep(18000); continue; }
    return { status: r.status, text: t, location: r.headers.get('location') };
  }
}
(async () => {
  const out = { testedAt: new Date().toISOString() };
  const root = await req(BASE + '/'); out.root = { status: root.status, len: root.text.length };
  console.log('root', root.status); await sleep(4000);
  for (const loc of ['de','fr']) {
    const url = BASE + '/' + loc + '/products/glomyx-e2-84-a2-christmas-light';
    const r = await req(url);
    const html = r.text;
    const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || null;
    const checks = {
      status: r.status, len: html.length, title: title,
      htmlLang: (html.match(/<html[^>]*lang="([^"]*)"/) || [])[1] || null,
      productTitleEnglish: /Glomyx™ Christmas Light/.test(html) || /Glomyx.{0,3} Christmas Light/.test(html),
      germanHints: ['In den Warenkorb','Zum Warenkorb','Warenkorb','Versand','Suche'].filter(function(w){ return html.indexOf(w) >= 0; }),
      frenchHints: ['Ajouter au panier','Panier','Livraison','Recherche','Quantité'].filter(function(w){ return html.indexOf(w) >= 0; }),
      languageSelector: /hdt-languages|popover-languages|Deutsch|Français/i.test(html),
      eurPrice: html.indexOf('\u20ac') >= 0,
    };
    out[loc] = checks;
    console.log(loc + ': ' + JSON.stringify(checks));
    await sleep(8000);
  }
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task32-live-locale-test.json', JSON.stringify(out, null, 1));
  console.log('SAVED live locale test');
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });