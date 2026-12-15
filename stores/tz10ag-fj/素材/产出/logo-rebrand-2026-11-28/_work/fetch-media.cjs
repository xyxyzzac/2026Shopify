// 只读：拉 Glomyx 两个商品的媒体清单（不改店）
// 用法: node fetch-media.cjs motor-scent glomyx-4k-64mp-flip-screen-digital-camera
const fs = require('fs');
const path = require('path');
const SHOP = 'tz10ag-fj.myshopify.com';
const API = '2025-10';
const ROOT = path.resolve(__dirname, '../../../..');           // -> stores/tz10ag-fj
const tokenFile = path.resolve(__dirname, '../../../../../../.tools/secrets/store-token-eu.json');

const token = JSON.parse(fs.readFileSync(tokenFile, 'utf8')).access_token;

async function gql(q, v) {
  const r = await fetch(`https://${SHOP}/admin/api/${API}/graphql.json`, {
    method: 'POST',
    headers: { 'X-Shopify-Access-Token': token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: q, variables: v || {} }),
  });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 800));
  return j.data;
}

const Q = `query($q: String!) {
  products(first: 10, query: $q) {
    nodes {
      id handle title status vendor
      media(first: 100) {
        nodes {
          id mediaContentType
          ... on MediaImage { image { url altText width height } }
        }
      }
      variants(first: 20) { nodes { id title sku price } }
    }
  }
}`;

(async () => {
  const handles = process.argv.slice(2);
  const out = { fetched_at: new Date().toISOString(), shop: SHOP, products: [] };
  for (const h of handles) {
    const d = await gql(Q, { q: `handle:${h}` });
    const nodes = d.products.nodes.filter(p => p.handle === h);
    if (!nodes.length) { console.log('NOT_FOUND', h); out.products.push({ handle: h, error: 'not_found' }); continue; }
    for (const p of nodes) {
      const media = p.media.nodes.map((m, i) => ({
        pos: i + 1,
        media_id: m.id.split('/').pop(),
        type: m.mediaContentType,
        url: m.image ? m.image.url.split('?')[0] : null,
        w: m.image ? m.image.width : null,
        h: m.image ? m.image.height : null,
        alt: m.image ? m.image.altText : null,
      }));
      console.log(h, p.status, 'media=' + media.length, 'variants=' + p.variants.nodes.length);
      out.products.push({ handle: h, id: p.id, title: p.title, status: p.status, vendor: p.vendor, media, variants: p.variants.nodes });
    }
  }
  const dst = path.join(__dirname, 'media-raw.json');
  fs.writeFileSync(dst, JSON.stringify(out, null, 1));
  console.log('WROTE', dst);
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
