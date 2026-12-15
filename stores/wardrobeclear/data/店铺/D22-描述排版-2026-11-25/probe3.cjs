const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const SHOP = 'xhj8pg-ir.myshopify.com';
const API = `https://${SHOP}/admin/api/2025-10`;
const out = __dirname;

async function gql(query, variables) {
  const r = await fetch(`${API}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': tok },
    body: JSON.stringify({ query, variables })
  });
  const j = await r.json();
  if (j.errors) throw new Error('GQL ' + JSON.stringify(j.errors).slice(0, 300));
  return j.data;
}

async function asset(key) {
  const r = await fetch(`${API}/themes/190232166633/assets.json?asset%5Bkey%5D=${encodeURIComponent(key)}`, { headers: { 'X-Shopify-Access-Token': tok } });
  if (r.status !== 200) return { key, status: r.status };
  const j = await r.json();
  fs.writeFileSync(path.join(out, 'theme', key.replace(/[\/]/g, '__')), j.asset.value, 'utf8');
  return { key, status: 200, lines: j.asset.value.split('\n').length, bytes: j.asset.value.length };
}

(async () => {
  fs.mkdirSync(path.join(out, 'theme'), { recursive: true });

  // 1) asset list -> find spz runtime
  const al = await fetch(`${API}/themes/190232166633/assets.json?fields=key,size`, { headers: { 'X-Shopify-Access-Token': tok } });
  const aj = await al.json();
  const keys = (aj.assets || []).map((a) => a.key);
  fs.writeFileSync(path.join(out, 'asset-keys.json'), JSON.stringify(keys, null, 1), 'utf8');
  console.log('assets_total=' + keys.length);
  console.log('spz_like=' + JSON.stringify(keys.filter((k) => /spz|accordion|panorama|splide|swiper/i.test(k)).slice(0, 30)));

  for (const k of ['blocks/_product-medias.liquid', 'sections/main-product.liquid', 'layout/theme.liquid', 'snippets/hdt-product-desc.liquid']) {
    console.log('fetch ' + JSON.stringify(await asset(k)));
  }

  // 2) all-products manual order
  const d = await gql(`query($id: ID!) { collection(id: $id) { id handle title sortOrder products(first: 6) { nodes { id handle title } } productsCount { count } } }`, { id: 'gid://shopify/Collection/514509963497' });
  console.log('all-products ' + JSON.stringify(d.collection, null, 1));
})().catch((e) => { console.log('ERR ' + e.message); process.exit(3); });
