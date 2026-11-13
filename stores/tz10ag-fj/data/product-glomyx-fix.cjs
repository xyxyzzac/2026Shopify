// GLOMYX brand fix: product titles + description_tag metafields. Usage: node product-glomyx-fix.cjs <brandProductsJson> <outJson> [--apply]
const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
const src = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const outFile = process.argv[3];
const apply = process.argv.includes('--apply');
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const fix = (s) => s.replace(/Glowmyx/g, 'Glomyx').replace(/glowmyx/g, 'glomyx').replace(/GLOWMYX/g, 'GLOMYX');
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query, variables }) });
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch (e) { throw new Error('PARSE ' + t.slice(0, 300)); }
  if (j.errors) throw new Error('GQL ' + JSON.stringify(j.errors).slice(0, 400));
  return j.data;
}
const plan = src.map((p) => {
  const newTitle = fix(p.title);
  const mfs = (p.mfs || []).filter((m) => /glowmyx/i.test(m.value || ''));
  return { id: p.id, handle: p.handle, oldTitle: p.title, newTitle, titleChanged: newTitle !== p.title,
    metafields: mfs.map((m) => ({ ownerId: p.id, namespace: m.ns, key: m.key, type: 'single_line_text_field', oldValue: m.value, value: fix(m.value) })) };
});
const summary = { mode: apply ? 'APPLY' : 'DRY-RUN', products: plan.length, titlesChanged: plan.filter(p => p.titleChanged).length, metafieldsChanged: plan.reduce((a, p) => a + p.metafields.length, 0), plan };
if (!apply) { fs.writeFileSync(outFile, JSON.stringify(summary, null, 1)); console.log(JSON.stringify({ mode: summary.mode, products: summary.products, titlesChanged: summary.titlesChanged, metafieldsChanged: summary.metafieldsChanged })); process.exit(0); }
(async () => {
  const results = { titleResults: [], metafieldResult: null };
  const titleQ = `mutation($product: ProductUpdateInput!) { productUpdate(product: $product) { product { id title } userErrors { field message } } }`;
  for (const p of plan) {
    if (!p.titleChanged) continue;
    const d = await gql(titleQ, { product: { id: p.id, title: p.newTitle } });
    results.titleResults.push({ id: p.id, handle: p.handle, ok: d.productUpdate.userErrors.length === 0, errors: d.productUpdate.userErrors, title: d.productUpdate.product && d.productUpdate.product.title });
  }
  const allMfs = plan.flatMap(p => p.metafields);
  if (allMfs.length) {
    const mfQ = `mutation($metafields: [MetafieldsSetInput!]!) { metafieldsSet(metafields: $metafields) { metafields { id key namespace value } userErrors { field message code } } }`;
    const d = await gql(mfQ, { metafields: allMfs.map(m => ({ ownerId: m.ownerId, namespace: m.namespace, key: m.key, type: m.type, value: m.value })) });
    results.metafieldResult = { ok: d.metafieldsSet.userErrors.length === 0, userErrors: d.metafieldsSet.userErrors, count: d.metafieldsSet.metafields.length };
  }
  fs.writeFileSync(outFile, JSON.stringify({ summary, results }, null, 1));
  console.log(JSON.stringify({ mode: 'APPLY', titlesOk: results.titleResults.filter(r => r.ok).length, titlesFailed: results.titleResults.filter(r => !r.ok).length, metafields: results.metafieldResult }));
})().catch(e => { console.error('ERR', e.message); process.exit(1); });