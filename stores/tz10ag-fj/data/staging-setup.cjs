// Create glomyx staging theme (duplicate current MAIN, rename) + delete obsolete glowmyx Files.
const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const MAIN_ID = 'gid://shopify/OnlineStoreTheme/188211855448';
const STAGING_NAME = 'glomyx-staging-2026-11-10';
const OLD_FILES = [
  'gid://shopify/MediaImage/47024079896664',
  'gid://shopify/MediaImage/47024083763288',
  'gid://shopify/MediaImage/47024084779096',
];
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query, variables }) });
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch (e) { throw new Error('PARSE ' + t.slice(0, 400)); }
  if (j.errors) throw new Error('GQL ' + JSON.stringify(j.errors).slice(0, 600));
  return j.data;
}
(async () => {
  const out = {};
  // 1) duplicate MAIN
  const dup = await gql(`mutation($id: ID!) { themeDuplicate(id: $id) { newTheme { id name role } userErrors { field message } } }`, { id: MAIN_ID });
  if (dup.themeDuplicate.userErrors.length) throw new Error('duplicate errors: ' + JSON.stringify(dup.themeDuplicate.userErrors));
  const newId = dup.themeDuplicate.newTheme.id;
  out.duplicate = dup.themeDuplicate.newTheme;
  // 2) rename
  const upd = await gql(`mutation($id: ID!, $theme: OnlineStoreThemeInput!) { themeUpdate(id: $id, theme: $theme) { theme { id name role } userErrors { field message } } }`, { id: newId, theme: { name: STAGING_NAME } });
  if (upd.themeUpdate.userErrors.length) throw new Error('rename errors: ' + JSON.stringify(upd.themeUpdate.userErrors));
  out.renamed = upd.themeUpdate.theme;
  // 3) delete obsolete Files
  const del = await gql(`mutation($fileIds: [ID!]!) { fileDelete(fileIds: $fileIds) { deletedFileIds userErrors { field message code } } }`, { fileIds: OLD_FILES });
  out.fileDelete = del.fileDelete;
  fs.writeFileSync('stores/tz10ag-fj/data/brand/staging-setup-result.json', JSON.stringify(out, null, 1), 'utf8');
  console.log(JSON.stringify(out, null, 1));
})().catch(e => { console.error('ERR', e.message); process.exit(1); });