const fs = require('fs');
const path = require('path');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token.json', 'utf8')).access_token;
const dir = __dirname;
const API = 'https://xhj8pg-ir.myshopify.com/admin/api/2025-07/graphql.json';

async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 500));
  return j.data;
}

(async () => {
  // A) klarna context in live product.json
  const pj = fs.readFileSync(path.join(dir, 'live-templates__product.json'), 'utf8').split('\n');
  pj.forEach((l, i) => { if (/klarna|diners|maestro/i.test(l)) console.log('product.json:' + (i + 1) + ' ' + l.trim().slice(0, 220)); });

  // B) list theme files
  const list = [];
  let after = null;
  for (let page = 0; page < 6; page++) {
    const d = await gql(`query($after:String){ theme(id:"gid://shopify/OnlineStoreTheme/190232166633"){ files(first:250, after:$after){ pageInfo{ hasNextPage endCursor } nodes{ filename } } } }`, { after });
    const f = d.theme.files;
    for (const n of f.nodes) list.push(n.filename);
    if (!f.pageInfo.hasNextPage) break;
    after = f.pageInfo.endCursor;
  }
  console.log('themeFiles=' + list.length);
  const hits = list.filter((f) => /footer|payment|icon|trust/i.test(f));
  console.log('matches=' + hits.length + '\n' + hits.join('\n'));

  // C) fetch those files
  const d2 = await gql(`query($filenames:[String!]!){ theme(id:"gid://shopify/OnlineStoreTheme/190232166633"){ files(filenames:$filenames){ nodes{ filename size body{ ... on OnlineStoreThemeFileBodyText { content } } } } } }`, { filenames: hits });
  const out = {};
  for (const n of d2.theme.files.nodes) {
    const c = n.body && n.body.content;
    if (typeof c !== 'string') continue;
    out[n.filename] = c;
    fs.writeFileSync(path.join(dir, 'live-' + n.filename.replace(/\//g, '__')), c, 'utf8');
    console.log('saved ' + n.filename + ' lines=' + c.split('\n').length);
  }
  fs.writeFileSync(path.join(dir, 'live-theme-file-list.json'), JSON.stringify(list, null, 1), 'utf8');
  fs.writeFileSync(path.join(dir, 'live-footer-payment-files.json'), JSON.stringify(Object.keys(out), null, 1), 'utf8');
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
