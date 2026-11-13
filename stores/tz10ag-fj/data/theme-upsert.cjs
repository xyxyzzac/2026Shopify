// Upsert one text file into a Shopify theme. Usage: node theme-upsert.cjs <themeGid> <filename> <localFile> <outJson>
const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
const themeId = process.argv[2], filename = process.argv[3], localFile = process.argv[4], out = process.argv[5];
const value = fs.readFileSync(localFile, 'utf8');
const query = 'mutation themeFilesUpsert($themeId: ID!, $files: [OnlineStoreThemeFilesUpsertFileInput!]!) { themeFilesUpsert(themeId: $themeId, files: $files) { upsertedThemeFiles { filename } userErrors { field message } } }';
fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json', {
  method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
  body: JSON.stringify({ query, variables: { themeId, files: [{ filename, body: { type: 'TEXT', value } }] } }),
}).then(r => r.text()).then(t => {
  fs.writeFileSync(out, t, 'utf8');
  try { const j = JSON.parse(t); console.log(JSON.stringify({ errors: j.errors || null, userErrors: j.data?.themeFilesUpsert?.userErrors, upserted: j.data?.themeFilesUpsert?.upsertedThemeFiles, bytes: value.length })); }
  catch (e) { console.log('PARSE_ERR', t.slice(0, 400)); }
}).catch(e => { console.error('ERR', e.message); process.exit(1); });