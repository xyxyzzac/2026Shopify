// task-27: verify actual HTTP 301 for old URLs + 200 for new URLs.
const fs = require('fs');
const MAP = [
  { id: 'gid://shopify/Product/15521510031448', old: 'bdzuml-e2-84-a2-motor-scent', next: 'glomyx-e2-84-a2-motor-scent' },
  { id: 'gid://shopify/Product/15521513078872', old: 'bdzuml-app-controlled-led-christmas-curtain-lights', next: 'glomyx-app-controlled-led-christmas-curtain-lights' },
  { id: 'gid://shopify/Product/15521515274328', old: 'bdzuml-e2-84-a2-smart-animated-christmas-balcony-lights', next: 'glomyx-e2-84-a2-smart-animated-christmas-balcony-lights' },
  { id: 'gid://shopify/Product/15521515405400', old: 'bdzuml-e2-84-a2-christmas-light', next: 'glomyx-e2-84-a2-christmas-light' },
];
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const sleep = (ms) => new Promise(function(r){ setTimeout(r, ms); });
async function getCookie() {
  const r = await fetch('https://glomyx.com/', { headers: { 'User-Agent': UA } });
  await r.text();
  const cookies = r.headers.getSetCookie ? r.headers.getSetCookie() : [];
  return cookies.map(function(c){ return c.split(';')[0]; }).join('; ');
}
async function fetchWithCookie(url, cookie, tries) {
  tries = tries || 4;
  for (let i = 1; i <= tries; i++) {
    const r = await fetch(url, { redirect: 'manual', headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'Accept-Language': 'en-US,en;q=0.9', 'Cookie': cookie, 'Referer': 'https://glomyx.com/' } });
    const body = await r.text();
    if (r.status === 429 && i < tries) { console.log('  429 on ' + url + ' retry ' + i); await sleep(12000); continue; }
    return { url: url, status: r.status, location: r.headers.get('location'), len: body.length, title: (body.match(/<title>([^<]*)<\/title>/) || [])[1] || null, bodyHead: body.slice(0, 100) };
  }
}
(async () => {
  const out = { verifiedAt: new Date().toISOString(), domain: 'glomyx.com', steps: [] };
  const cookie = await getCookie();
  out.cookieObtained = cookie.length > 0;
  await sleep(3000);
  const control404 = await fetchWithCookie('https://glomyx.com/products/__no_such_product_xyz__', cookie);
  out.control404 = control404;
  console.log(JSON.stringify({ label: 'control404', status: control404.status, location: control404.location }));
  await sleep(5000);
  for (const m of MAP) {
    const oldUrl = 'https://glomyx.com/products/' + m.old;
    const oldRes = await fetchWithCookie(oldUrl, cookie);
    await sleep(4000);
    const newRes = await fetchWithCookie('https://glomyx.com/products/' + m.next, cookie);
    await sleep(4000);
    const rec = { old: m.old, next: m.next, oldUrl: oldUrl, oldStatus: oldRes.status, oldLocation: oldRes.location, newStatus: newRes.status, newTitle: newRes.title, newLen: newRes.len,
      is301: oldRes.status === 301, redirectsToNew: (oldRes.location || '').indexOf('/products/' + m.next) >= 0, newIs200: newRes.status === 200 };
    out.steps.push(rec);
    console.log(JSON.stringify(rec));
  }
  // myshopify domain chain test (one case)
  const mg = await fetchWithCookie('https://tz10ag-fj.myshopify.com/products/' + MAP[0].old, cookie);
  out.myshopifyChain = { status: mg.status, location: mg.location };
  console.log(JSON.stringify({ label: 'myshopify-old', status: mg.status, location: mg.location }));
  out.allPass = out.steps.length === 4 && out.steps.every(function(s){ return s.is301 && s.redirectsToNew && s.newIs200; });
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task27-verify.json', JSON.stringify(out, null, 1));
  console.log('ALL PASS: ' + out.allPass);
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });