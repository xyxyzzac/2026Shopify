// 找出 WC 全店 alt 为空的图片，下载 800px 版本，并生成带序号的对照表
const fs = require('fs');
const path = require('path');
const root = 'C:/Users/zachary.liu/Desktop/6/2026shopify';
const tok = JSON.parse(fs.readFileSync(root + '/.tools/secrets/store-token.json', 'utf8')).access_token;
const API = 'https://xhj8pg-ir.myshopify.com/admin/api/2025-10/graphql.json';
const outDir = path.join(root, 'stores/wardrobeclear/data/店铺/alt-2026-11-28/vision-25');
fs.mkdirSync(outDir, { recursive: true });
async function gql(q, v) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q, variables: v }) });
  return r.json();
}
(async () => {
  let cursor = null, products = [];
  for (;;) {
    const r = await gql(`query ($c: String) { products(first: 50, after: $c) { pageInfo { hasNextPage endCursor } nodes { id handle title media(first: 60) { nodes { id alt mediaContentType ... on MediaImage { image { url width height } } } } } } }`, { c: cursor });
    if (!r.data) { console.log('GQL_ERR ' + JSON.stringify(r).slice(0, 600)); process.exit(1); }
    products = products.concat(r.data.products.nodes);
    if (!r.data.products.pageInfo.hasNextPage) break;
    cursor = r.data.products.pageInfo.endCursor;
    await new Promise((s) => setTimeout(s, 250));
  }
  const rows = [];
  for (const p of products) {
    let i = 0;
    for (const m of p.media.nodes) {
      i++;
      if (!m.alt || !String(m.alt).trim()) rows.push({ product_id: p.id.split('/').pop(), handle: p.handle, title: p.title, pos: i, image_id: m.id, w: m.image.w, h: m.image.h, url: m.image.url });
    }
  }
  fs.writeFileSync(path.join(outDir, 'empty-alt.json'), JSON.stringify(rows, null, 1), 'utf8');
  console.log('products=' + products.length + ' emptyAlt=' + rows.length);
  // 下载 800px
  for (let k = 0; k < rows.length; k++) {
    const r = rows[k];
    const u = r.url.replace(/\.(jpg|jpeg|png|webp)(\?.*)?$/i, '.jpg') + (r.url.includes('?') ? '&' : '?') + 'width=800';
    const res = await fetch(u);
    const buf = Buffer.from(await res.arrayBuffer());
    const name = String(k + 1).padStart(2, '0') + '.jpg';
    fs.writeFileSync(path.join(outDir, name), buf);
    r.local = name;
    console.log(name + ' ' + res.status + ' ' + buf.length + 'B  ' + r.handle.slice(0, 42) + ' pos=' + r.pos + ' ' + r.w + 'x' + r.h);
    await new Promise((s) => setTimeout(s, 300));
  }
  fs.writeFileSync(path.join(outDir, 'empty-alt.json'), JSON.stringify(rows, null, 1), 'utf8');
})();
