const fs = require('fs');
const path = require('path');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token.json', 'utf8')).access_token;
const dir = __dirname;
const outBase = path.join(dir, 'theme');

const wanted = [
  'blocks/_product-ask-question.liquid',
  'blocks/_product-countdown.liquid',
  'blocks/_product-badges.liquid',
  'blocks/_product-buy-button.liquid',
  'blocks/_product-medias.liquid',
  'blocks/_group-product.liquid',
];

const q = `query($filenames:[String!]!){
  theme(id:"gid://shopify/OnlineStoreTheme/190232166633"){
    files(filenames:$filenames){
      nodes{ filename size body{ ... on OnlineStoreThemeFileBodyText { content } } }
    }
  }
}`;

(async () => {
  const r = await fetch('https://xhj8pg-ir.myshopify.com/admin/api/2025-07/graphql.json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query: q, variables: { filenames: wanted } }),
  });
  const j = await r.json();
  if (j.errors) { console.error('GQLERR', JSON.stringify(j.errors).slice(0, 800)); process.exit(1); }
  for (const n of j.data.theme.files.nodes) {
    const c = n.body && n.body.content;
    if (typeof c !== 'string') { console.log('SKIP', n.filename, n.size); continue; }
    const p = path.join(outBase, n.filename.replace(/\//g, '__'));
    fs.writeFileSync(p, c, 'utf8');
    console.log(n.filename, 'lines=' + c.split('\n').length, 'bytes=' + Buffer.byteLength(c, 'utf8'));
  }
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
