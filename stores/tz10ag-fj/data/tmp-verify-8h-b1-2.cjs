// CEO 回读 2：最近改动的商品 / 集合顺序 / MAIN 主题里的 christmas 模板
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

  const recent = await gql(`{
    products(first: 12, sortKey: UPDATED_AT, reverse: true) {
      nodes { handle title templateSuffix updatedAt descriptionHtml variants(first:2){nodes{price compareAtPrice}} }
    }
  }`);
  out.recentProducts = recent.products.nodes.map(p => ({
    handle: p.handle, suffix: p.templateSuffix, updatedAt: p.updatedAt,
    descLen: (p.descriptionHtml || '').length, v: p.variants.nodes,
  }));

  const col = await gql(`{ collectionByHandle(handle:"christmas-promotion"){ products(first:10, sortKey:MANUAL){ nodes { handle } } } }`);
  out.christmasPromotionOrder = col.collectionByHandle ? col.collectionByHandle.products.nodes.map(n => n.handle) : null;

  const th = await gql(`query($id: ID!){ theme(id:$id){ id name role files(first:3, filenames:["templates/product.christmas.json","templates/product.1to1.json"]){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`,
    { id: 'gid://shopify/OnlineStoreTheme/189067198552' });
  out.themeFiles = th.theme.files.nodes.map(f => {
    const c = (f.body && f.body.content) || '';
    return {
      filename: f.filename, len: c.length,
      hasColor141414: c.includes('color:#141414'),
      only15: c.includes('Only 15 left'),
      christmasSuffix: c.includes('"1to1"') || null,
      head: c.slice(0, 120).replace(/\s+/g, ' '),
    };
  });

  fs.writeFileSync('stores/tz10ag-fj/data/tmp-verify-8h-b1-2.json', JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
