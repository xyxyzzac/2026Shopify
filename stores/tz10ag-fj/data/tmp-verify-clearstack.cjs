const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const store = 'tz10ag-fj.myshopify.com';
const v = '2025-07';
async function gql(query, variables) {
  const r = await fetch('https://' + store + '/admin/api/' + v + '/graphql.json', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (!j.data) throw new Error(JSON.stringify(j).slice(0, 800));
  return j.data;
}
const cnt = (s, re) => (s.match(re) || []).length;
async function main() {
  const p = await gql(`query { products(first: 1, query: "handle:brightmas-smart-balcony-lights") { nodes { handle templateSuffix updatedAt descriptionHtml } } }`);
  const prod = p.products.nodes[0];
  const d = prod.descriptionHtml || '';
  const blockStart = d.indexOf('class="fb-clear"');
  const block = blockStart >= 0 ? d.slice(blockStart, d.indexOf('class="fb-faq"', blockStart)) : '';
  const out = {
    handle: prod.handle,
    suffix: prod.templateSuffix,
    updatedAt: prod.updatedAt,
    len: d.length,
    newImg: cnt(d, /warehouse-glomyx-a-2048/gi),
    oldHost: cnt(d, /myshopline/gi),
    warehouseHeading: cnt(d, /Warehouse Clearance/gi),
    cssStacked: cnt(d, /\.fb-clear\{[^}]*grid-template-columns:1fr/gi),
    cssTwoCol: cnt(d, /grid-template-columns:1fr 1fr/gi),
    cssBorder0: cnt(d, /\.fb-clear\{[^}]*border:0/gi),
    blockFound: blockStart >= 0,
    blockLen: block.length,
    blockH2: cnt(block, /<h2/gi),
    blockImg: cnt(block, /<img/gi),
    blockP: cnt(block, /<p>/gi),
    blockPill: cnt(block, /Limited Quantity/gi),
    blockSrcA: (block.match(/src="([^"]+)"/) || [])[1] || null,
    pTexts: (block.match(/<p>([\s\S]*?)<\/p>/g) || []).map(x => x.replace(/<\/?p>/g, '').slice(0, 60)),
  };
  fs.writeFileSync('stores/tz10ag-fj/data/tmp-verify-clearstack.json', JSON.stringify(out, null, 1), 'utf8');
  console.log(JSON.stringify(out, null, 1));
}
main().catch(e => { console.error('ERR ' + e.message); process.exit(1); });
