const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json','utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const ids = [
  'gid://shopify/MediaImage/47024079896664',
  'gid://shopify/MediaImage/47024083763288',
  'gid://shopify/MediaImage/47024084779096',
];
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query: query, variables: variables }) });
  const t = await r.text(); const j = JSON.parse(t);
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 500));
  return j.data;
}
(async () => {
  const out = { ids, before: null, mutation: null, after: null };
  out.before = await gql('query($ids: [ID!]!) { nodes(ids: $ids) { id ... on MediaImage { id fileStatus alt } } }', { ids });
  console.log('BEFORE:', JSON.stringify(out.before));
  const d = await gql('mutation($ids: [ID!]!) { fileDelete(fileIds: $ids) { deletedFileIds userErrors { field message } } }', { ids });
  out.mutation = d.fileDelete;
  console.log('DELETE:', JSON.stringify(d.fileDelete));
  // verify gone
  const after = await gql('query($ids: [ID!]!) { nodes(ids: $ids) { id } }', { ids });
  out.after = after;
  console.log('AFTER:', JSON.stringify(after));
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task36-glowmyx-files-delete.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });