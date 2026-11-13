// Upload one image to Shopify Files: stagedUploadsCreate -> POST -> fileCreate.
// Usage: node logo-upload.cjs <filePath> <shopifyFilename> <altText> <outJson>
const fs = require('fs');
const path = require('path');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
const filePath = process.argv[2];
const filename = process.argv[3];
const alt = process.argv[4] || '';
const out = process.argv[5] || 'stores/tz10ag-fj/data/brand/upload-result.json';
const data = fs.readFileSync(filePath);
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';

async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query, variables }) });
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch(e) { throw new Error('PARSE ' + t.slice(0,300)); }
  if (j.errors) throw new Error('GQL ' + JSON.stringify(j.errors).slice(0,500));
  return j.data;
}

(async () => {
  const stageQ = `mutation($input: [StagedUploadInput!]!) { stagedUploadsCreate(input: $input) { stagedTargets { url resourceUrl parameters { name value } } userErrors { field message } } }`;
  const sd = await gql(stageQ, { input: [{ resource: 'IMAGE', filename, mimeType: 'image/png', fileSize: String(data.length), httpMethod: 'POST' }] });
  if (sd.stagedUploadsCreate.userErrors.length) throw new Error('stage errors: ' + JSON.stringify(sd.stagedUploadsCreate.userErrors));
  const target = sd.stagedUploadsCreate.stagedTargets[0];

  const fd = new FormData();
  for (const p of target.parameters) fd.append(p.name, p.value);
  fd.append('file', new Blob([data], { type: 'image/png' }), filename);
  const up = await fetch(target.url, { method: 'POST', body: fd });
  const upText = await up.text();
  if (!(up.ok || up.status === 201 || up.status === 204)) throw new Error('upload failed ' + up.status + ' ' + upText.slice(0,300));

  const createQ = `mutation($files: [FileCreateInput!]!) { fileCreate(files: $files) { files { id alt fileStatus ... on MediaImage { image { url width height } } } userErrors { field message } } }`;
  const cr = await gql(createQ, { files: [{ originalSource: target.resourceUrl, contentType: 'IMAGE', filename, alt }] });
  fs.writeFileSync(out, JSON.stringify({ staged: { url: target.url, resourceUrl: target.resourceUrl }, uploadStatus: up.status, create: cr }, null, 1), 'utf8');
  console.log(JSON.stringify({ ok: cr.fileCreate.userErrors.length === 0, errors: cr.fileCreate.userErrors, files: cr.fileCreate.files }, null, 1));
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
