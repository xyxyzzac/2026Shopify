const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const store = 'tz10ag-fj.myshopify.com';
const v = '2025-07';
async function gql(query) {
  const r = await fetch('https://' + store + '/admin/api/' + v + '/graphql.json', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query }),
  });
  const j = await r.json();
  if (!j.data) throw new Error(JSON.stringify(j).slice(0, 800));
  return j.data;
}
const cnt = (s, re) => (s.match(re) || []).length;
async function main() {
  const p = await gql(`query { products(first: 1, query: "handle:brightmas-smart-balcony-lights") { nodes { updatedAt descriptionHtml } } }`);
  const prod = p.products.nodes[0];
  const d = prod.descriptionHtml || '';
  const i = d.indexOf('class="fb-clear"');
  const j2 = d.indexOf('class="fb-faq"', i);
  const block = i >= 0 ? d.slice(i, j2 > i ? j2 : i + 4000) : '';
  const css = (d.slice(0, d.indexOf('</style>')).match(/\.fb-clear[^{]*\{[^}]*\}/g) || []);
  const out = {
    updatedAt: prod.updatedAt,
    len: d.length,
    blockLen: block.length,
    img: cnt(block, /<img/gi),
    pill: cnt(block, /Limited Quantity/gi),
    cards: cnt(block, /fb-cl-card|fb-cl-col|fb-clear-card/gi),
    titles: {
      stock: cnt(block, /Stock Overload/gi),
      storage: cnt(block, /Storage Pressure/gi),
      value: cnt(block, /Better Value Now/gi),
    },
    nums: { n01: cnt(block, />01</g), n02: cnt(block, />02</g), n03: cnt(block, />03</g) },
    svg: cnt(block, /<svg/gi),
    oldBar: cnt(d, /fb-pill/gi),
    cssRules: css,
    blockHead: block.slice(0, 1400),
  };
  fs.writeFileSync('stores/tz10ag-fj/data/tmp-verify-clearblock3.json', JSON.stringify(out, null, 1), 'utf8');
  console.log(JSON.stringify({ ...out, blockHead: out.blockHead.slice(0, 200) }, null, 1));
  console.log('---- CSS ----');
  console.log(css.join('\n').slice(0, 3000));
}
main().catch(e => { console.error('ERR ' + e.message); process.exit(1); });
