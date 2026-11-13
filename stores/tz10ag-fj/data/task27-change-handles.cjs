// task-27: change 4 handles with redirectNewHandle:true + verify redirects via REST.
const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const REST = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07';
const MAP = [
  { id: 'gid://shopify/Product/15521510031448', old: 'bdzuml-e2-84-a2-motor-scent', next: 'glomyx-e2-84-a2-motor-scent' },
  { id: 'gid://shopify/Product/15521513078872', old: 'bdzuml-app-controlled-led-christmas-curtain-lights', next: 'glomyx-app-controlled-led-christmas-curtain-lights' },
  { id: 'gid://shopify/Product/15521515274328', old: 'bdzuml-e2-84-a2-smart-animated-christmas-balcony-lights', next: 'glomyx-e2-84-a2-smart-animated-christmas-balcony-lights' },
  { id: 'gid://shopify/Product/15521515405400', old: 'bdzuml-e2-84-a2-christmas-light', next: 'glomyx-e2-84-a2-christmas-light' },
];
const sleep = (ms) => new Promise(function(r){ setTimeout(r, ms); });
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query: query, variables: variables || {} }) });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { throw new Error('PARSE ' + t.slice(0, 300)); }
  if (j.errors) throw new Error('GQL ' + JSON.stringify(j.errors).slice(0, 500));
  return j.data;
}
async function getRedirects() {
  const r = await fetch(REST + '/redirects.json?limit=250', { headers: { 'X-Shopify-Access-Token': token } });
  const j = await r.json();
  return j.redirects || [];
}
(async () => {
  const out = { startedAt: new Date().toISOString(), steps: [], redirectsBefore: await getRedirects() };
  // check conflicts for next handles
  const conflictQ = 'query { products(first: 20, query: "' + MAP.map(function(m){ return 'handle:' + m.next; }).join(' OR ') + '") { nodes { id handle } } }';
  const cq = await gql(conflictQ);
  out.nextHandleConflicts = cq.products.nodes;
  if (cq.products.nodes.length) throw new Error('next handle conflicts: ' + JSON.stringify(cq.products.nodes));

  const upd = 'mutation($product: ProductUpdateInput!) { productUpdate(product: $product) { product { id handle title onlineStoreUrl } userErrors { field message } } }';
  for (const m of MAP) {
    const d = await gql(upd, { product: { id: m.id, handle: m.next, redirectNewHandle: true } });
    const rec = { id: m.id, old: m.old, next: m.next, userErrors: d.productUpdate.userErrors, product: d.productUpdate.product };
    await sleep(2000);
    const redirects = await getRedirects();
    const expectPath = '/products/' + m.old;
    rec.redirect = redirects.find(function(r){ return r.path === expectPath; }) || null;
    rec.redirectCount = redirects.length;
    out.steps.push(rec);
    console.log(JSON.stringify(rec));
    await sleep(1500);
  }
  out.redirectsAfter = await getRedirects();
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task27-change-result.json', JSON.stringify(out, null, 1));
  console.log('SAVED. redirectsBefore=' + out.redirectsBefore.length + ' redirectsAfter=' + out.redirectsAfter.length);
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });