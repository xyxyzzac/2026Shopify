// task-27: retry remaining verification (4th old URL + myshopify chain) and merge into verify json.
const fs = require('fs');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const sleep = (ms) => new Promise(function(r){ setTimeout(r, ms); });
async function getCookie() {
  const r = await fetch('https://glomyx.com/', { headers: { 'User-Agent': UA } });
  await r.text();
  const c = r.headers.getSetCookie ? r.headers.getSetCookie() : [];
  return c.map(function(x){ return x.split(';')[0]; }).join('; ');
}
async function fetchWithCookie(url, cookie, tries) {
  tries = tries || 6;
  for (let i = 1; i <= tries; i++) {
    const r = await fetch(url, { redirect: 'manual', headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'Accept-Language': 'en-US,en;q=0.9', 'Cookie': cookie, 'Referer': 'https://glomyx.com/' } });
    const body = await r.text();
    if (r.status === 429 && i < tries) { console.log('  429 ' + url + ' retry ' + i); await sleep(15000); continue; }
    return { url: url, status: r.status, location: r.headers.get('location'), len: body.length, title: (body.match(/<title>([^<]*)<\/title>/) || [])[1] || null };
  }
}
(async () => {
  const cookie = await getCookie();
  console.log('cookie ok:', cookie.length > 0);
  await sleep(3000);
  const target = 'https://glomyx.com/products/bdzuml-e2-84-a2-christmas-light';
  let res;
  for (let round = 1; round <= 3; round++) {
    res = await fetchWithCookie(target, cookie);
    console.log('round ' + round + ': status=' + res.status + ' loc=' + res.location);
    if (res.status !== 429) break;
    await sleep(30000);
  }
  await sleep(4000);
  const mg = await fetchWithCookie('https://tz10ag-fj.myshopify.com/products/bdzuml-e2-84-a2-motor-scent', cookie);
  console.log('myshopify: status=' + mg.status + ' loc=' + mg.location);
  // merge into existing verify json
  const path = 'stores/tz10ag-fj/data/queries/q-task27-verify.json';
  const j = JSON.parse(fs.readFileSync(path, 'utf8'));
  const idx = j.steps.findIndex(function(s){ return s.old === 'bdzuml-e2-84-a2-christmas-light'; });
  if (idx >= 0) {
    const s = j.steps[idx];
    s.oldStatus = res.status; s.oldLocation = res.location; s.is301 = res.status === 301;
    s.redirectsToNew = (res.location || '').indexOf('/products/glomyx-e2-84-a2-christmas-light') >= 0;
    if (res.status !== 301) s.verifiedInRound = 'retry-failed-429';
  }
  j.recheckAt = new Date().toISOString();
  j.myshopifyChain = { status: mg.status, location: mg.location };
  j.allPass = j.steps.length === 4 && j.steps.every(function(s){ return s.is301 && s.redirectsToNew && s.newIs200; });
  fs.writeFileSync(path, JSON.stringify(j, null, 1));
  console.log('ALL PASS: ' + j.allPass);
  j.steps.forEach(function(s){ console.log(JSON.stringify({old:s.old, oldStatus:s.oldStatus, loc:s.oldLocation, newStatus:s.newStatus, ok:s.is301&&s.redirectsToNew&&s.newIs200})); });
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });