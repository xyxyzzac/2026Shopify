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
  out.product = { status: prod.status, len: prod.text.length };
  const html = prod.text;
  const hreflang = [...html.matchAll(/<link[^>]+hreflang="([^"]+)"[^>]*href="([^"]+)"/g)].map(function(m){ return { lang: m[1], href: m[2] }; });
  const langLinks = [...html.matchAll(/href="([^"]*(?:\/de\/|\/fr\/|locale=|country=)[^"]*)"/g)].map(function(m){ return m[1]; }).slice(0, 20);
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || null;
  out.product.title = title;
  out.product.hreflang = hreflang.slice(0, 10);
  out.product.langLinks = [...new Set(langLinks)].slice(0, 15);
  out.product.hasLanguageWrap = /hdt-languages|popover-languages/.test(html);
  out.product.deStrings = ['Deutsch','In den Warenkorb','Warenkorb'].filter(function(w){ return html.indexOf(w) >= 0; });
  console.log(JSON.stringify(out.product, null, 1).slice(0, 2500));
  // try German URL from hreflang
  const de = hreflang.find(function(h){ return h.lang && h.lang.toLowerCase().indexOf('de') === 0; });
  if (de) {
    await sleep(6000);
    const g = await req(de.href.indexOf('http') === 0 ? de.href : BASE + de.href);
    const ghtml = g.text;
    out.german = { url: de.href, status: g.status, len: ghtml.length,
      title: (ghtml.match(/<title>([^<]*)<\/title>/) || [])[1] || null,
      htmlLang: (ghtml.match(/<html[^>]*lang="([^"]*)"/) || [])[1] || null,
      germanHints: ['In den Warenkorb','Zum Warenkorb','Warenkorb','Versand','Suche','Deutsch'].filter(function(w){ return ghtml.indexOf(w) >= 0; }),
      productTitleEnglish: /Glomyx™ Christmas Light|Glomyx.{0,3}Christmas Light/.test(ghtml),
      hasLangSelector: /hdt-languages|popover-languages/.test(ghtml) };
    console.log('GERMAN:', JSON.stringify(out.german));
  }
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task32-live-locale-test2.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });