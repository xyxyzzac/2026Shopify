const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json','utf8')).access_token;
const ids = [
  'gid://shopify/Product/15521497251928',
  'gid://shopify/Product/15521497514072',
  'gid://shopify/Product/15521497743448',
  'gid://shopify/Product/15521497841752',
];
async function gql(q, v) { const r = await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json', { method:'POST', headers:{'Content-Type':'application/json','X-Shopify-Access-Token':token}, body: JSON.stringify({query:q, variables:v}) }); const t=await r.text(); const j=JSON.parse(t); if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0,300)); return j.data; }
(async () => {
  const out = [];
  const q = 'mutation($product: ProductUpdateInput!) { productUpdate(product: $product) { product { id handle title status } userErrors { field message } } }';
  for (const id of ids) {
    const d = await gql(q, { product: { id: id, status: 'DRAFT' } });
    out.push(d.productUpdate);
    console.log(JSON.stringify(d.productUpdate));
  }
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task36-starbucks-draft.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR '+e.message); process.exit(1); });