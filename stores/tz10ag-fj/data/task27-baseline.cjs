// task-27 baseline: fetch old URLs on primary domain (slow, retry on 429) + snapshot.
const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const OLD = [
  'bdzuml-e2-84-a2-motor-scent',
  'bdzuml-app-controlled-led-christmas-curtain-lights',
  'bdzuml-e2-84-a2-smart-animated-christmas-balcony-lights',
  'bdzuml-e2-84-a2-christmas-light',
];
const sleep = (ms) => new Promise(function(r){ setTimeout(r, ms); });
async function fetchSlow(url, tries) {
  tries = tries || 5;
  for (let i = 1; i <= tries; i++) {
    try {
      const r = await fetch(url, { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36', 'Accept': 'text/html,application/xhtml+xml' } });
      const body = await r.text();
      if (r.status === 429 && i < tries) { console.log('  429 on ' + url + ' try ' + i + ', retry in 15s'); await sleep(15000); continue; }
      return { url: url, status: r.status, location: r.headers.get('location'), len: body.length, bodyHead: body.slice(0, 120) };
    } catch (e) { if (i < tries) { await sleep(8000); continue; } return { url: url, error: String(e), cause: e.cause ? e.cause.code : null }; }
  }
}
async function gql(query) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query: query }) });
  const t = await r.text(); const j = JSON.parse(t);
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 400));
  return j.data;
}
(async () => {
  const out = { baselineAt: new Date().toISOString(), oldSnapshot: [], fetches: [] };
  const query = 'query { products(first: 20, query: "' + OLD.map(function(h){ return 'handle:' + h; }).join(' OR ') + '") { nodes { id handle title onlineStoreUrl status variantsCount { count } images(first: 50) { nodes { id url altText } } } } }';
  const d = await gql(query);
  out.oldSnapshot = d.products.nodes;
  for (const h of OLD) {
    const res = await fetchSlow('https://glomyx.com/products/' + h);
    out.fetches.push(Object.assign({ label: 'old:' + h }, res));
    console.log(JSON.stringify({ label: 'old:' + h, status: res.status, location: res.location, len: res.len }));
    await sleep(6000);
  }
  const controls = ['https://glomyx.com/products/glowlume-lights', 'https://glomyx.com/products/__no_such_product__', 'https://glomyx.com/'];
  for (const u of controls) {
    const res = await fetchSlow(u);
    out.fetches.push(Object.assign({ label: 'control:' + u }, res));
    console.log(JSON.stringify({ label: 'control:' + u, status: res.status, location: res.location, len: res.len }));
    await sleep(6000);
  }
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task27-baseline.json', JSON.stringify(out, null, 1));
  console.log('SAVED q-task27-baseline.json | snapshot products: ' + out.oldSnapshot.length);
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });