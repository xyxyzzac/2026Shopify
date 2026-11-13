const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const targets = [
  { id: 'gid://shopify/Product/15521502330968', handle: 'lot-de-6-grandes-...-b0fjm1fc13' },
  { id: 'gid://shopify/Product/15521506263128', handle: 'mini-jerry-can-diffuser-remote-control-aroma-oil-bundle-2' },
];
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query: query, variables: variables }) });
  const t = await r.text(); const j = JSON.parse(t);
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 400));
  return j.data;
}
(async () => {
  const out = [];
  const mutation = 'mutation($product: ProductUpdateInput!) { productUpdate(product: $product) { product { id handle title status } userErrors { field message } } }';
  for (const t of targets) {
    const d = await gql(mutation, { product: { id: t.id, status: 'DRAFT' } });
    out.push({ id: t.id, handle: t.handle, userErrors: d.productUpdate.userErrors, product: d.productUpdate.product });
    console.log(JSON.stringify(out[out.length - 1]));
  }
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-urgent-zeroprice-draft.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });