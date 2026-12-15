// D3 只读：Admin GraphQL 取 3 个 SKU 的权威字段（价格/划线价/变体/描述/尺码相关 metafield/图片）
// 只读查询，无任何 mutation。用法: node d3-admin.cjs
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../../../../..'); // -> 2026shopify
const tokenFile = path.join(ROOT, '.tools/secrets/store-token.json');
const SHOP = process.env.SHOP || 'xhj8pg-ir.myshopify.com';
const OUT = path.join(__dirname, 'd3-admin-summary.json');

const HANDLES = {
  P1: 'corduroy-polo-collar-sweater-couple-autumn-and-winter-style-plus-velvet-thickened-simple-fashion-lamb-wool-coat-comfort-long-sleeve-clothes-vintage-streetwear-vacation-outfits',
  P2: 'men-s-cotton-blend-hoodie-long-sleeve-regular-fit-1',
  P3: '5-packoversized-unisex-vintage-heavyweight-cotton-t-shirts-2196492748344',
};

const Q = `query P($q: String!) {
  products(first: 2, query: $q) {
    nodes {
      id title handle status publishedAt onlineStoreUrl
      seo { title description }
      options { name values }
      variantsCount { count }
      totalInventory
      variants(first: 5) {
        nodes { id title price compareAtPrice availableForSale inventoryQuantity selectedOptions { name value } }
      }
      images(first: 3) { nodes { url altText width height } }
      metafields(first: 25) { nodes { namespace key type value } }
      descriptionHtml
      description
    }
  }
}`;

function token() {
  const j = JSON.parse(fs.readFileSync(tokenFile, 'utf8'));
  const t = j.access_token || j.accessToken || j.token;
  if (!t) throw new Error('no token in ' + tokenFile + ' keys=' + Object.keys(j));
  return t;
}

async function gql(query, vars) {
  const res = await fetch(`https://${SHOP}/admin/api/2024-10/graphql.json`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token': token(),
    },
    body: JSON.stringify({ query, variables: vars }),
  });
  const body = await res.text();
  return { status: res.status, body };
}

(async () => {
  const out = { measuredAt: new Date().toISOString(), shop: SHOP, products: {} };
  for (const [code, handle] of Object.entries(HANDLES)) {
    const r = await gql(Q, { q: `handle:${handle}` });
    let parsed = null;
    try { parsed = JSON.parse(r.body); } catch (e) {}
    const node = parsed && parsed.data && parsed.data.products && parsed.data.products.nodes && parsed.data.products.nodes.find(p => p.handle === handle);
    out.products[code] = {
      handle,
      httpStatus: r.status,
      found: !!node,
      errors: parsed && parsed.errors ? parsed.errors : null,
      node: node || null,
    };
    console.log(code, 'status', r.status, 'found', !!node, 'errors', JSON.stringify(parsed && parsed.errors || null).slice(0, 300));
    await new Promise(res => setTimeout(res, 1200));
  }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log('saved', OUT);
})();
