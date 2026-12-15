const fs = require('fs');
const tok = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json';
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
}
const DIR = 'stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/';
const CAM = 'gid://shopify/Product/15581384867928';
async function main() {
  const restore = fs.readFileSync(`${DIR}g10c-before-cam.html`, 'utf8');
  const cur = await gql(`query($id:ID!){product(id:$id){descriptionHtml}}`, { id: CAM });
  console.log('current len', cur.product.descriptionHtml.length, 'restore len', restore.length);
  if (cur.product.descriptionHtml === restore) { console.log('ALREADY_EQUAL'); return; }
  const r = await gql(`mutation($p:ProductUpdateInput!){productUpdate(product:$p){product{id updatedAt} userErrors{field message}}}`, { p: { id: CAM, descriptionHtml: restore } });
  if (r.productUpdate.userErrors.length) throw new Error(JSON.stringify(r.productUpdate.userErrors));
  const after = await gql(`query($id:ID!){product(id:$id){descriptionHtml templateSuffix}}`, { id: CAM });
  const h = after.product.descriptionHtml;
  const c = re => (h.match(re) || []).length;
  console.log('AFTER len', h.length, 'equal', h === restore, 'suffix', after.product.templateSuffix);
  console.log('hits', JSON.stringify({ shipH3: c(/Shipping &amp; Returns|Shipping & Returns/gi), nineThirteen: c(/9–13/gi), tenTo17: c(/10–17 business days/gi), upTo7: c(/up to 7 business days/gi), threeDays: c(/3 business days/gi), imgs: c(/<img/gi) }));
}
main().catch(e => { console.error(e); process.exit(1); });
