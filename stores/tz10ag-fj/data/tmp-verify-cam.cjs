const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const store = 'tz10ag-fj.myshopify.com';
const v = '2025-07';

async function gql(query, variables) {
  const r = await fetch('https://' + store + '/admin/api/' + v + '/graphql.json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (!j.data) throw new Error(JSON.stringify(j).slice(0, 800));
  return j.data;
}

async function main() {
  const out = {};

  const t = await gql(`{ themes(first: 30) { nodes { id name role } } }`);
  out.themes = t.themes.nodes.map(x => ({ id: x.id.split('/').pop(), name: x.name, role: x.role }));
  out.main = out.themes.find(x => x.role === 'MAIN');

  const copyId = '189067198552';
  const f = await gql(`query($id: ID!) { theme(id: $id) { files(first: 250) { nodes { filename } } } }`, { id: 'gid://shopify/OnlineStoreTheme/' + copyId });
  const files = f.theme.files.nodes.map(x => x.filename);
  out.copyFiles = files.length;
  out.hasCamTemplate = files.includes('templates/product.1to1-cam.json');
  out.hasOldCamTemplate = files.includes('templates/product.1to1cam.json');
  out.hasOneToOne = files.includes('templates/product.1to1.json');

  const p = await gql(`query($q: String!) { products(first: 5, query: $q) { nodes { handle title templateSuffix descriptionHtml
      variants(first: 20) { nodes { sku price compareAtPrice inventoryQuantity availableForSale } } } } }`, { q: 'handle:glomyx-4k-64mp-flip-screen-digital-camera' });
  const prod = p.products.nodes[0];
  const d = prod.descriptionHtml || '';
  out.camera = {
    handle: prod.handle,
    suffix: prod.templateSuffix,
    descLen: d.length,
    buvoraq: (d.match(/buvoraq/gi) || []).length,
    myshopline: (d.match(/myshopline/gi) || []).length,
    cdnImgs: (d.match(/cdn\.shopify\.com/g) || []).length,
    keyFeatures: /KEY FEATURES/i.test(d),
    colorOptions: /COLOR OPTIONS/i.test(d),
    inTheBox: /IN THE BOX/i.test(d),
    batteryNote: /IMPORTANT BATTERY NOTE/i.test(d),
    accessoryGuide: /Accessory Guide/i.test(d),
    customerCare: /CUSTOMER CARE/i.test(d),
    supportGlomyx: (d.match(/support@glomyx\.com/g) || []).length,
    emma: /Emma/.test(d), lucas: /Lucas/.test(d),
    variants: prod.variants.nodes.map(x => `${x.sku}|${x.price}|${x.compareAtPrice}|${x.inventoryQuantity}|${x.availableForSale}`),
  };

  const b = await gql(`query($q: String!) { products(first: 5, query: $q) { nodes { handle templateSuffix descriptionHtml } } }`, { q: 'handle:brightmas-smart-balcony-lights' });
  const bp = b.products.nodes[0];
  out.brightmas = { suffix: bp.templateSuffix, descLen: (bp.descriptionHtml || '').length };

  console.log(JSON.stringify(out, null, 1));
}

main().catch(e => { console.error('ERR ' + e.message); process.exit(1); });
