const fs = require('fs');
const tok = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json';
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
}
const P = { bm: 'gid://shopify/Product/15521516421208', cam: 'gid://shopify/Product/15581384867928' };
async function main() {
  for (const k of Object.keys(P)) {
    const d = await gql(`query($id:ID!){product(id:$id){templateSuffix updatedAt descriptionHtml}}`, { id: P[k] });
    const h = d.product.descriptionHtml;
    const c = re => (h.match(re) || []).length;
    console.log(`== ${k} suffix=${d.product.templateSuffix} updated=${d.product.updatedAt} htmlLen=${h.length} imgs=${c(/<img/gi)}`);
    console.log('   hits', JSON.stringify({ twoDays: c(/within 2 business days/gi), threeDays: c(/within 3 business days/gi), ten17: c(/10–17 business days/gi), upTo7: c(/up to 7 business days/gi), nine13: c(/9–13/gi), three5: c(/3–5 business days/gi), fifteen30: c(/15–30/gi), designs100: c(/100s of Designs/g), morebasic: c(/More than basic lights/g), hundreds: c(/Hundreds of individually controlled LEDs/g) }));
  }
}
main().catch(e => { console.error(e); process.exit(1); });
