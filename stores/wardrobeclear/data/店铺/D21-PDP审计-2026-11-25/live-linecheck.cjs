const fs = require('fs');
const path = require('path');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token.json', 'utf8')).access_token;
const dir = __dirname;

const wanted = ['templates/product.json', 'templates/index.json', 'blocks/_product-trust-badge.liquid'];

const q = `query($filenames:[String!]!){
  theme(id:"gid://shopify/OnlineStoreTheme/190232166633"){
    role
    name
    files(filenames:$filenames){
      nodes{ filename size body{ ... on OnlineStoreThemeFileBodyText { content } } }
    }
  }
}`;

function lines(content) { return content.split('\n'); }
function findLine(ls, needle) {
  const out = [];
  for (let i = 0; i < ls.length; i++) if (ls[i].includes(needle)) out.push(i + 1);
  return out;
}

(async () => {
  const r = await fetch('https://xhj8pg-ir.myshopify.com/admin/api/2025-07/graphql.json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query: q, variables: { filenames: wanted } }),
  });
  const j = await r.json();
  if (j.errors) { console.error('GQLERR', JSON.stringify(j.errors).slice(0, 600)); process.exit(1); }
  const t = j.data.theme;
  console.log('theme:', t.name, 'role=' + t.role);
  const store = {};
  for (const n of t.files.nodes) {
    const c = n.body && n.body.content;
    if (typeof c !== 'string') { console.log('SKIP', n.filename); continue; }
    const ls = lines(c);
    store[n.filename] = ls;
    fs.writeFileSync(path.join(dir, 'live-' + n.filename.replace(/\//g, '__')), c, 'utf8');
    console.log(n.filename + ' lines=' + ls.length + ' bytes=' + Buffer.byteLength(c, 'utf8'));
  }

  const pj = store['templates/product.json'] || [];
  const markers = [
    'live-viewers-count',
    'id="counter-text"',
    'id="sales-count"',
    'Selling fast! [count]',
    'HURRY UP! SALE ENDS IN:',
    'free_shipping_threshold = 3000',
    'away from free shipping',
    '10\u201317 business days after dispatch',
  ];
  for (const m of markers) console.log('  product.json [' + m + '] -> lines ' + JSON.stringify(findLine(pj, m)));

  const ij = store['templates/index.json'] || [];
  console.log('index.json [6.99] -> lines ' + JSON.stringify(findLine(ij, '6.99')));
  for (const ln of findLine(ij, '6.99')) console.log('   :' + ln + ' ' + ij[ln - 1].trim().slice(0, 300));

  const tb = store['blocks/_product-trust-badge.liquid'] || [];
  const iconsLine = tb.findIndex((x) => /visa|klarna|icon_list|payment_icons/.test(x));
  console.log('trust-badge first icon-ish line=' + (iconsLine + 1));
  const pjStr = pj.join('\n');
  const m = pjStr.match(/"(?:icon|icons|icon_list|image)":\s*"([^"]*klarna[^"]*)"/);
  console.log('product.json klarna icon string=' + (m ? m[1] : '(not found)'));
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
