// Glomyx 划线价排查：只读（商品变体价 + 主题文件 + markets 覆盖）
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token-glomyx.json'), 'utf8')).access_token;
const SHOP = 'tz10ag-fj.myshopify.com';
const API = `https://${SHOP}/admin/api/2025-10`;
const out = __dirname;

async function gql(query, variables) {
  const r = await fetch(`${API}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': tok },
    body: JSON.stringify({ query, variables })
  });
  const j = await r.json();
  if (j.errors) throw new Error('GQL ' + JSON.stringify(j.errors).slice(0, 400));
  return j.data;
}

async function main() {
  const res = {};
  // 1) scopes
  try {
    const d = await gql(`query { currentAppInstallation { accessScopes { handle } } shop { name currencyCode myshopifyDomain } }`);
    res.shop = d.shop;
    res.scopes = d.currentAppInstallation.accessScopes.map((s) => s.handle);
    console.log('shop=' + JSON.stringify(d.shop));
    console.log('scopes(' + res.scopes.length + ')=' + res.scopes.join(','));
  } catch (e) { console.log('scopes ERR ' + e.message); }

  // 2) product + variants
  const q = `query($h: String!) { productByHandle(handle: $h) { id handle title status onlineStoreUrl templateSuffix variants(first: 10) { nodes { id title price compareAtPrice sku } } priceRangeV2 { minVariantPrice { amount currencyCode } maxVariantPrice { amount currencyCode } } } }`;
  try {
    const d = await gql(q, { h: 'glomyx-4k-64mp-flip-screen-digital-camera' });
    res.product = d.productByHandle;
    console.log('product=' + JSON.stringify(d.productByHandle, null, 1).slice(0, 1200));
    fs.writeFileSync(path.join(out, 'glomyx-camera-product.json'), JSON.stringify(d.productByHandle, null, 2), 'utf8');
  } catch (e) { console.log('product ERR ' + e.message); }

  // 3) themes
  try {
    const d = await gql(`query { themes(first: 20) { nodes { id name role } } }`);
    res.themes = d.themes.nodes;
    console.log('themes=' + JSON.stringify(d.themes.nodes));
    fs.writeFileSync(path.join(out, 'glomyx-themes.json'), JSON.stringify(d.themes.nodes, null, 2), 'utf8');
  } catch (e) { console.log('themes ERR ' + e.message); }

  // 4) markets / price lists（能否读到地区覆盖）
  try {
    const d = await gql(`query { markets(first: 10) { nodes { id name enabled primary regions(first: 5) { nodes { name } } } } }`);
    res.markets = d.markets.nodes;
    console.log('markets=' + JSON.stringify(d.markets.nodes).slice(0, 600));
  } catch (e) { console.log('markets ERR ' + e.message); }

  fs.writeFileSync(path.join(out, 'glomyx-price-probe.json'), JSON.stringify(res, null, 2), 'utf8');
}
main().catch((e) => { console.log('ERR ' + e.message); process.exit(3); });
