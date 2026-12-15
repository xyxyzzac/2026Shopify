// CEO 回读：按钮价已改回 false + 吸底条价格块
const fs = require('fs');
const tok = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8'));
const T = tok.access_token;
const SHOP = 'tz10ag-fj.myshopify.com';
const MAIN = 'gid://shopify/OnlineStoreTheme/189067198552';
const FILES = ['templates/product.1to1.json', 'templates/product.1to1-cam.json', 'templates/product.christmas.json', 'sections/main-product.liquid', 'templates/product.json'];

async function gql(query, variables) {
  const r = await fetch(`https://${SHOP}/admin/api/2025-07/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': T },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
}

(async () => {
  const q = `query($id: ID!, $names: [String!]!){ theme(id:$id){ files(first: 10, filenames: $names){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`;
  const d = await gql(q, { id: MAIN, names: FILES });
  const out = d.theme.files.nodes.map(f => {
    const c = (f.body && f.body.content) || '';
    const pv = [...c.matchAll(/show_price_variant"\s*:\s*(true|false)/g)].map(m => m[1]);
    return {
      file: f.filename, len: c.length,
      showPriceVariant: pv,
      dataMoney: (c.match(/data-money=/g) || []).length,
      stickyPriceSpan: (c.match(/data-sticky-price/g) || []).length,
      addToCartDashPrice: /Add to cart - \{/.test(c) || /Add to cart - €/.test(c),
      typoProduc: (c.match(/produc:/g) || []).length,
    };
  });
  fs.writeFileSync('stores/tz10ag-fj/data/tmp-verify-p0b.json', JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
