const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json','utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
async function gql(q, v) { const r = await fetch(API, { method:'POST', headers:{'Content-Type':'application/json','X-Shopify-Access-Token':token}, body: JSON.stringify({query:q, variables:v}) }); const t = await r.text(); const j = JSON.parse(t); if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0,600)); return j.data; }
const mapping = [
  ['gid://shopify/Page/168211415128','stores/tz10ag-fj/data/pages/task45-restructure/terms-of-service.html'],
  ['gid://shopify/Page/168213053528','stores/tz10ag-fj/data/pages/task45-restructure/intellectual-property-rights.html'],
  ['gid://shopify/Page/167995441240','stores/tz10ag-fj/data/pages/task45-restructure/return-policy.html'],
  ['gid://shopify/Page/167995703384','stores/tz10ag-fj/data/pages/task45-restructure/shipping-delivery.html'],
  ['gid://shopify/Page/167995408472','stores/tz10ag-fj/data/pages/task45-restructure/privacy-policy.html'],
  ['gid://shopify/Page/167995277400','stores/tz10ag-fj/data/pages/task45-restructure/contact-us.html'],
];
(async () => {
  const out = [];
  for (const [id, path] of mapping) {
    const body = fs.readFileSync(path, 'utf8');
    const d = await gql('mutation($id: ID!, $page: PageUpdateInput!) { pageUpdate(id: $id, page: $page) { page { id handle title isPublished } userErrors { field message } } }', { id: id, page: { body: body } });
    out.push({ id, handle: d.pageUpdate.page.handle, userErrors: d.pageUpdate.userErrors });
    console.log(JSON.stringify(out[out.length-1]));
  }
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task45-update-results.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });