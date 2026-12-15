const fs = require('fs');
const tok = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json';
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
}
const BM = 'gid://shopify/Product/15521516421208';
const DIR = 'stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/';
const TIMING_NEW = 'Orders are processed within 2 business days (Monday–Friday). Delivery takes 10–17 business days after dispatch, and this does not include our processing time.';
const REFUND_NEW = 'We process refunds within 10 business days of receiving your return, and it can take up to 7 business days to appear on your statement.';
const hits = h => {
  const c = re => (h.match(re) || []).length;
  return { twoDays: c(/within 2 business days/gi), threeDays: c(/within 3 business days/gi), ten17: c(/10–17 business days/gi), upTo7: c(/up to 7 business days/gi), nine13: c(/9–13/gi), nine14: c(/9–14/gi), three5: c(/3–5 business days/gi), fifteen30: c(/15–30/gi), tenDays: c(/10 business days/gi) };
};
async function main() {
  const d = await gql(`query($id:ID!){product(id:$id){descriptionHtml}}`, { id: BM });
  let h = d.product.descriptionHtml;
  fs.writeFileSync(`${DIR}ops-g10-bm-before.html`, h);
  const before = hits(h);
  const reDel = /Orders are processed within 3 business days[\s\S]*?processing time\./;
  const reRef = /If your return is approved,[\s\S]*?for your bank to post it\./;
  const m1 = h.match(reDel), m2 = h.match(reRef);
  if (!m1 || !m2) throw new Error('paragraphs not found: ' + !!m1 + ' ' + !!m2);
  h = h.replace(reDel, TIMING_NEW).replace(reRef, REFUND_NEW);
  fs.writeFileSync(`${DIR}ops-g10-bm-after.html`, h);
  const r = await gql(`mutation($p:ProductUpdateInput!){productUpdate(product:$p){product{id updatedAt} userErrors{field message}}}`, { p: { id: BM, descriptionHtml: h } });
  if (r.productUpdate.userErrors.length) throw new Error(JSON.stringify(r.productUpdate.userErrors));
  const rb = await gql(`query($id:ID!){product(id:$id){descriptionHtml updatedAt}}`, { id: BM });
  const after = hits(rb.product.descriptionHtml);
  const equal = rb.product.descriptionHtml === h;
  const obj = { appliedAt: new Date().toISOString(), updatedAt: rb.product.updatedAt, beforeLen: d.product.descriptionHtml.length, afterLen: h.length, equal, before, after, removed: { delivery: m1[0], refund: m2[0] } };
  fs.writeFileSync(`${DIR}ops-g10-bm-report.json`, JSON.stringify(obj, null, 2));
  console.log('MUTATION userErrors', JSON.stringify(r.productUpdate.userErrors), 'updatedAt', rb.product.updatedAt);
  console.log('len', obj.beforeLen, '->', obj.afterLen, 'equal', equal);
  console.log('before', JSON.stringify(before));
  console.log('after ', JSON.stringify(after));
}
main().catch(e => { console.error(e); process.exit(1); });
