const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json','utf8')).access_token;
const body = fs.readFileSync(process.argv[2],'utf8');
(async () => {
  const r = await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json', { method:'POST', headers:{'Content-Type':'application/json','X-Shopify-Access-Token':token}, body: JSON.stringify({ query: 'mutation($id: ID!, $page: PageUpdateInput!) { pageUpdate(id: $id, page: $page) { page { id handle title isPublished } userErrors { field message } } }', variables: { id: 'gid://shopify/Page/168211415128', page: { body: body } } }) });
  console.log(await r.text());
})().catch(function(e){ console.error('ERR '+e.message); process.exit(1); });