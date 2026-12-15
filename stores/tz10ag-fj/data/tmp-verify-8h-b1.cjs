// CEO 独立回读：运营「8 小时作战 第 1 批」四项上线声明
const fs = require('fs');
const tok = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8'));
const T = tok.access_token;
const SHOP = 'tz10ag-fj.myshopify.com';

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
  const out = {};

  const themes = await gql(`{ themes(first: 20) { nodes { id name role updatedAt } } }`);
  out.mainThemes = themes.themes.nodes.filter(t => t.role === 'MAIN').map(t => ({ id: t.id, name: t.name, updatedAt: t.updatedAt }));
  out.themeCount = themes.themes.nodes.length;

  const prods = await gql(`{
    products(first: 20, query: "title:*christmas* OR title:*Christmas*") {
      nodes { id handle title templateSuffix updatedAt descriptionHtml variants(first: 3){ nodes { price compareAtPrice sku inventoryQuantity } } }
    }
  }`);
  out.christmasProducts = prods.products.nodes.map(p => ({
    handle: p.handle, title: p.title, suffix: p.templateSuffix, updatedAt: p.updatedAt,
    descLen: (p.descriptionHtml || '').length,
    variants: p.variants.nodes,
  }));

  const bm = await gql(`query($h: String!){ productByHandle(handle: $h) { handle templateSuffix updatedAt descriptionHtml } }`, { h: 'brightmas-smart-balcony-lights' });
  const bmP = bm.productByHandle;
  out.brightmas = { suffix: bmP.templateSuffix, updatedAt: bmP.updatedAt, descLen: bmP.descriptionHtml.length };

  const col = await gql(`{ collectionByHandle(handle: "christmas-promotion") { handle products(first: 10, sortKey: MANUAL) { nodes { handle } } } }`);
  out.christmasPromotionOrder = col.collectionByHandle ? col.collectionByHandle.products.nodes.map(n => n.handle) : null;

  fs.writeFileSync('stores/tz10ag-fj/data/tmp-verify-8h-b1.json', JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
