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
const BM = 'gid://shopify/Product/15521516421208';
const CAM = 'gid://shopify/Product/15581384867928';

const TIMING_NEW = 'Orders are processed within 2 business days (Monday–Friday). Delivery takes 10–17 business days after dispatch, and this does not include our processing time.';
const REFUND_NEW = 'We process refunds within 10 business days of receiving your return, and it can take up to 7 business days to appear on your statement.';

function hits(h) {
  const c = re => (h.match(re) || []).length;
  return {
    nineThirteen: c(/9–13|9-13/gi), threeFive: c(/3–5 business days|3-5 business days/gi), within3: c(/within 3 business days/gi),
    tenTo17: c(/10–17 business days/gi), upTo7: c(/up to 7 business days/gi), within2: c(/within 2 business days/gi),
    tenDays: c(/10 business days/gi), nineFourteen: c(/9–14|9-14/gi), otherRanges: c(/15–30|10–18/gi)
  };
}
async function patchBm(html) {
  const before = hits(html);
  let out = html;
  const reDel = /Orders are processed within 3 business days[\s\S]*?processing time\./;
  const reRef = /If your return is approved,[\s\S]*?for your bank to post it\./;
  const m1 = out.match(reDel), m2 = out.match(reRef);
  if (!m1) throw new Error('BM delivery paragraph not found');
  if (!m2) throw new Error('BM refund paragraph not found');
  out = out.replace(reDel, TIMING_NEW).replace(reRef, REFUND_NEW);
  return { out, before, removed: { delivery: m1[0], refund: m2[0] } };
}
async function patchCam(html) {
  const before = hits(html);
  if (before.nineThirteen + before.threeFive + before.within3 + before.tenDays + before.nineFourteen + before.otherRanges > 0) throw new Error('CAM unexpectedly has policy numbers');
  const anchor = '<div class="gmx-cam-care">';
  if (html.indexOf(anchor) < 0) throw new Error('CAM care anchor missing');
  const block = `<h3>Shipping &amp; Returns</h3>
  <p>${TIMING_NEW} ${REFUND_NEW} You may request a return or exchange within 30 days of receiving your order; email support@glomyx.com before sending an item back.</p>
  `;
  const out = html.replace(anchor, block + anchor);
  return { out, before, inserted: block };
}
async function main() {
  const results = {};
  for (const [k, id, fn] of [['bm', BM, patchBm], ['cam', CAM, patchCam]]) {
    const d = await gql(`query($id:ID!){product(id:$id){descriptionHtml templateSuffix}}`, { id });
    const html = d.product.descriptionHtml;
    fs.writeFileSync(`${DIR}g10c-before-${k}.html`, html);
    const p = await fn(html);
    fs.writeFileSync(`${DIR}g10c-after-${k}.html`, p.out);
    const r = await gql(`mutation($p:ProductUpdateInput!){productUpdate(product:$p){product{id descriptionHtml updatedAt} userErrors{field message}}}`, { p: { id, descriptionHtml: p.out } });
    if (r.productUpdate.userErrors.length) throw new Error(JSON.stringify(r.productUpdate.userErrors));
    const after = await gql(`query($id:ID!){product(id:$id){descriptionHtml templateSuffix mediaCount{count}}}`, { id });
    const h2 = after.product.descriptionHtml;
    results[k] = {
      suffix: after.product.templateSuffix, media: after.product.mediaCount.count,
      beforeLen: html.length, afterLen: h2.length,
      beforeHits: p.before, afterHits: hits(h2),
      removed: p.removed || null, inserted: p.inserted || null,
      readbackEqual: h2 === p.out
    };
    console.log(`== ${k} suffix=${results[k].suffix} media=${results[k].media} len ${html.length} -> ${h2.length} equal=${results[k].readbackEqual}`);
    console.log('   beforeHits', JSON.stringify(results[k].beforeHits));
    console.log('   afterHits ', JSON.stringify(results[k].afterHits));
  }
  fs.writeFileSync(`${DIR}g10c-report.json`, JSON.stringify(results, null, 2));
}
main().catch(e => { console.error(e); process.exit(1); });
