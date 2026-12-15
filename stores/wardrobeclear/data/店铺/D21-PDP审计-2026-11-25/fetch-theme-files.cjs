const fs = require('fs');
const path = require('path');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token.json', 'utf8')).access_token;
const dir = __dirname;
const outBase = path.join(dir, 'theme');

const wanted = [
  'templates/product.json',
  'templates/product.only_config.json',
  'sections/main-product.liquid',
  'sections/main-product-tabs.liquid',
  'snippets/buy-buttons.liquid',
  'snippets/product-variant-options.liquid',
  'snippets/payment-terms.liquid',
  'snippets/hdt-pr-single-review.liquid',
  'blocks/_delivery_return.liquid',
  'blocks/_product-delivery-return.liquid',
  'blocks/_product-size-chart.liquid',
  'blocks/_product-live-review.liquid',
  'blocks/_product-tab-review.liquid',
  'blocks/_payment_icons.liquid',
  'blocks/_img_trust.liquid',
  'blocks/_product-trust-badge.liquid',
  'blocks/_product-tax-ship.liquid',
  'blocks/_product-payment-terms.liquid',
  'snippets/size-list.liquid',
  'snippets/sizes.liquid',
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
  const nodes = j.data.theme.files.nodes;
  fs.mkdirSync(outBase, { recursive: true });
  const got = [];
  for (const n of nodes) {
    const c = n.body && n.body.content;
    if (typeof c !== 'string') { console.log('SKIP(no text)', n.filename, n.size); continue; }
    const p = path.join(outBase, n.filename.replace(/\//g, '__'));
    fs.writeFileSync(p, c, 'utf8');
    got.push({ filename: n.filename, size: n.size, bytes: Buffer.byteLength(c, 'utf8'), lines: c.split('\n').length, saved: p });
  }
  fs.writeFileSync(path.join(dir, 'theme-files-fetched.json'), JSON.stringify(got, null, 1), 'utf8');
  for (const g of got) console.log(`${g.filename}\tsize=${g.size}\tlines=${g.lines}\tbytes=${g.bytes}`);
  const missing = wanted.filter((w) => !got.find((g) => g.filename === w));
  console.log('MISSING:', missing.join(', ') || '(none)');
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
