const fs = require('fs');
const tok = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json';
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
}
const PID = 'gid://shopify/Product/15581384867928';
const BID = 'gid://shopify/Product/15521516421208';
if (!fs.existsSync('stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/g10b-live.json')) fs.writeFileSync('stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/g10b-live.json', '{}');
async function main() {
  const d = await gql(`query{
    c:product(id:"${PID}"){id title templateSuffix status updatedAt descriptionHtml description mediaCount{count} variantsCount{count} media(first:10){nodes{id alt}}}
    b:product(id:"${BID}"){id title templateSuffix status updatedAt description mediaCount{count} variantsCount{count}}
  }`);
  const out = { cam: {}, bm: {} };
  for (const [k, p] of [['cam', d.c], ['bm', d.b]]) {
    const h = p.description || '';
    out[k].id = p.id; out[k].title = p.title; out[k].templateSuffix = p.templateSuffix; out[k].status = p.status;
    out[k].updatedAt = p.updatedAt; out[k].descLen = h.length; out[k].mediaCount = p.mediaCount.count; out[k].variants = p.variantsCount.count;
    out[k].imgs = (h.match(/<img/g) || []).length;
    out[k].hits = {
      mystore: (h.match(/myshopline/gi) || []).length,
      buvoraq: (h.match(/buvoraq/gi) || []).length,
      bdzuml: (h.match(/bdzuml/gi) || []).length,
      designs100: (h.match(/100s of Designs/g) || []).length,
      morebasic: (h.match(/More than basic lights/g) || []).length,
      hundreds: (h.match(/Hundreds of individually controlled LEDs/g) || []).length,
      growing: (h.match(/A growing library of festive designs/g) || []).length,
      animated_not: (h.match(/Animated designs, not just plain lights/g) || []).length,
      indiv_only: (h.match(/^Individually controlled LEDs/gm) || []).length
    };
    if (p.media) out[k].alts = p.media.nodes.map(n => ({ id: n.id, alt: n.alt }));
  }
  fs.writeFileSync('stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/g10b-live.json', JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
}
main().catch(e => { console.error(e); process.exit(1); });
