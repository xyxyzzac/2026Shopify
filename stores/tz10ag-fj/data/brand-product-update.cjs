/* task-15 步骤B：18 个商品标题 + SEO 的 Bdzuml -> Glowmyx（改造前已存 before JSON） */
const fs = require('fs');
const STORE = 'tz10ag-fj.myshopify.com', API = '2025-07';
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
async function gql(q, v) {
  const r = await fetch('https://' + STORE + '/admin/api/' + API + '/graphql.json', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query: q, variables: v }) });
  const j = JSON.parse(await r.text());
  if (j.errors) return { gqlErrors: j.errors };
  return j.data;
}
const M = 'mutation($product: ProductUpdateInput!){ productUpdate(product: $product){ product { id handle title seo { title description } } userErrors { field message } } }';
(async () => {
  const after = JSON.parse(fs.readFileSync('stores/tz10ag-fj/data/brand/after-products-2026-11-10.json', 'utf8').replace(/^\uFEFF/, ''));
  const before = JSON.parse(fs.readFileSync('stores/tz10ag-fj/data/brand/before-products-2026-11-10.json', 'utf8').replace(/^\uFEFF/, ''));
  const log = [];
  for (const p of after) {
    const input = { id: p.id, title: p.title };
    if (p.seo && (p.seo.title != null || p.seo.description != null)) input.seo = { title: p.seo.title, description: p.seo.description };
    const res = await gql(M, { product: input });
    if (res.gqlErrors) { log.push({ id: p.id, handle: p.handle, status: 'GQL_ERROR', errors: res.gqlErrors }); console.log('GQL_ERR ' + p.handle + ' ' + JSON.stringify(res.gqlErrors).slice(0, 300)); continue; }
    const u = res.productUpdate;
    const ok = u.userErrors.length === 0 && u.product && u.product.title === p.title;
    log.push({ id: p.id, handle: p.handle, ok, title: u.product && u.product.title, seo: u.product && u.product.seo, userErrors: u.userErrors });
    console.log((ok ? 'OK   ' : 'FAIL ') + p.handle + ' => ' + (u.product && u.product.title) + (u.userErrors.length ? ' | ' + JSON.stringify(u.userErrors) : ''));
  }
  fs.writeFileSync('stores/tz10ag-fj/data/brand/product-update-log-2026-11-10.json', JSON.stringify(log, null, 1));
  // 全量回读校验
  const Q = '{ products(first: 250){ nodes { id handle title seo { title description } } } }';
  const d = await gql(Q);
  const nodes = d.products.nodes;
  const remainingTitle = nodes.filter(p => /bdzuml/i.test(p.title));
  const remainingSeo = nodes.filter(p => /bdzuml/i.test((p.seo && (p.seo.title || '') + ' ' + (p.seo.description || '')) || ''));
  const glowTitle = nodes.filter(p => /glowmyx/i.test(p.title));
  console.log('READBACK products=' + nodes.length + ' remainingTitle=' + remainingTitle.length + ' remainingSeo=' + remainingSeo.length + ' glowTitle=' + glowTitle.length);
  const okAll = log.every(l => l.ok) && remainingTitle.length === 0 && remainingSeo.length === 0 && glowTitle.length === 18;
  fs.writeFileSync('stores/tz10ag-fj/data/brand/product-readback-2026-11-10.json', JSON.stringify({ total: nodes.length, remainingTitle: remainingTitle.map(p => p.handle), remainingSeo: remainingSeo.map(p => p.handle), glowTitle: glowTitle.map(p => p.handle), okAll }, null, 1));
  console.log('RESULT ' + (okAll ? 'PASS' : 'FAIL'));
  if (!okAll) process.exit(2);
})().catch(e => { console.error('ERR ' + e.message); process.exit(1); });
