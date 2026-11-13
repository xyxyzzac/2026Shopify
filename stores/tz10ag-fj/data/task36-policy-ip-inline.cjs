const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json','utf8')).access_token;
const body = fs.readFileSync('stores/tz10ag-fj/data/policies/task36-policy-write/terms-policy-after-ip-inline.html','utf8');
(async () => {
  const r = await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json', { method:'POST', headers:{'Content-Type':'application/json','X-Shopify-Access-Token':token}, body: JSON.stringify({ query: 'mutation($p: ShopPolicyInput!) { shopPolicyUpdate(shopPolicy: $p) { shopPolicy { id type title } userErrors { field message } } }', variables: { p: { type: 'TERMS_OF_SERVICE', body: body } } }) });
  console.log(await r.text());
})().catch(function(e){ console.error('ERR '+e.message); process.exit(1); });