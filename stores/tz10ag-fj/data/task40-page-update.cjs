const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json','utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
async function gql(q, v) { const r = await fetch(API, { method:'POST', headers:{'Content-Type':'application/json','X-Shopify-Access-Token':token}, body: JSON.stringify({query:q, variables:v}) }); const t = await r.text(); const j = JSON.parse(t); if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0,600)); return j.data; }
(async () => {
  const out = {};
  const ipr = fs.readFileSync('stores/tz10ag-fj/data/pages/task40-ipr-audit/intellectual-property-rights-new.html','utf8');
  out.ipr = (await gql('mutation($id: ID!, $page: PageUpdateInput!) { pageUpdate(id: $id, page: $page) { page { id handle title isPublished } userErrors { field message } } }', { id: 'gid://shopify/Page/168213053528', page: { body: ipr } })).pageUpdate;
  console.log('IPR: ' + JSON.stringify(out.ipr));
  const contact = fs.readFileSync('stores/tz10ag-fj/data/pages/task40-ipr-audit/contact-new.html','utf8');
  out.contact = (await gql('mutation($id: ID!, $page: PageUpdateInput!) { pageUpdate(id: $id, page: $page) { page { id handle title isPublished } userErrors { field message } } }', { id: 'gid://shopify/Page/167941177432', page: { body: contact } })).pageUpdate;
  console.log('CONTACT: ' + JSON.stringify(out.contact));
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task40-update-results.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });