// Page body updater (glowmyx-ops, task-19). Usage: node page-update.cjs <pageGid> <bodyFile> <outJson>
const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
const id = process.argv[2], bodyFile = process.argv[3], out = process.argv[4];
const body = fs.readFileSync(bodyFile, 'utf8');
const query = 'mutation pageUpdate($id: ID!, $page: PageUpdateInput!) { pageUpdate(id: $id, page: $page) { page { id handle title isPublished updatedAt } userErrors { field message } } }';
fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
  body: JSON.stringify({ query, variables: { id, page: { body } } }),
}).then(r => r.text()).then(t => {
  fs.writeFileSync(out, t, 'utf8');
  try { const j = JSON.parse(t); console.log(JSON.stringify({ ok: !j.errors && (!j.data.pageUpdate.userErrors || !j.data.pageUpdate.userErrors.length), errors: j.errors || j.data.pageUpdate.userErrors, page: j.data?.pageUpdate?.page, bodyLen: body.length })); }
  catch (e) { console.log('PARSE_ERR', t.slice(0, 300)); }
}).catch(e => { console.error('ERR', e.message); process.exit(1); });