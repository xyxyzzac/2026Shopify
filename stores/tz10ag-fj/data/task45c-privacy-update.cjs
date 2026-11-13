const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json','utf8')).access_token;
(async () => {
  const body = fs.readFileSync('stores/tz10ag-fj/data/pages/task45-restructure/privacy-policy.html','utf8');
  const r = await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json', { method:'POST', headers:{'Content-Type':'application/json','X-Shopify-Access-Token':token}, body: JSON.stringify({ query: 'mutation($id: ID!, $page: PageUpdateInput!) { pageUpdate(id: $id, page: $page) { page { id handle title } userErrors { field message } } }', variables: { id: 'gid://shopify/Page/167995408472', page: { body: body } } }) });
  console.log(await r.text());
})().catch(function(e){ console.error('ERR '+e.message); process.exit(1); });