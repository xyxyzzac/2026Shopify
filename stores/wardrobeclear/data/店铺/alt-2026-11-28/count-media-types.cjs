const fs = require('fs');
const root = 'C:/Users/zachary.liu/Desktop/6/2026shopify';
const tok = JSON.parse(fs.readFileSync(root + '/.tools/secrets/store-token.json', 'utf8')).access_token;
const API = 'https://xhj8pg-ir.myshopify.com/admin/api/2025-10/graphql.json';
async function gql(q, v) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q, variables: v }) });
  return r.json();
}
(async () => {
  let cursor = null, products = [];
  for (;;) {
    const r = await gql(`query ($c: String) { products(first: 50, after: $c) { pageInfo { hasNextPage endCursor } nodes { handle media(first: 60) { nodes { __typename alt mediaContentType } } } } }`, { c: cursor });
    if (!r.data) { console.log('ERR ' + JSON.stringify(r).slice(0, 400)); process.exit(1); }
    products = products.concat(r.data.products.nodes);
    if (!r.data.products.pageInfo.hasNextPage) break;
    cursor = r.data.products.pageInfo.endCursor;
    await new Promise((s) => setTimeout(s, 250));
  }
  const stat = {};
  let total = 0, empty = 0;
  const byTypeEmpty = {};
  for (const p of products) for (const m of p.media.nodes) {
    total++;
    const t = m.__typename + '/' + m.mediaContentType;
    stat[t] = (stat[t] || 0) + 1;
    if (!m.alt || !String(m.alt).trim()) { empty++; byTypeEmpty[t] = (byTypeEmpty[t] || 0) + 1; }
  }
  console.log('products=' + products.length + ' media_total=' + total + ' empty_alt=' + empty);
  console.log('by_type ' + JSON.stringify(stat));
  console.log('by_type_empty ' + JSON.stringify(byTypeEmpty));
})();
