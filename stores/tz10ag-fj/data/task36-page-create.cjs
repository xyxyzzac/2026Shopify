const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json','utf8')).access_token;
const body = fs.readFileSync(process.argv[2],'utf8');
const title = 'Terms of Service';
const handle = 'terms-of-service';
(async () => {
  const q = 'mutation($page: PageCreateInput!) { pageCreate(page: $page) { page { id handle title isPublished } userErrors { field message } } }';
  const r = await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json', { method: 'POST', headers: { 'Content-Type':'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query: q, variables: { page: { title, handle, body, isPublished: true } } }) });
  const t = await r.text(); console.log(t);
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });