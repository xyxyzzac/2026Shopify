// 1) 独立核验 487 条 alt（不依赖 apply 脚本自己的回读）2) 看 Glomyx 商品 publishedAt
const fs = require('fs');
const path = require('path');
const root = 'C:/Users/zachary.liu/Desktop/6/2026shopify';
const tok = JSON.parse(fs.readFileSync(root + '/.tools/secrets/store-token.json', 'utf8')).access_token;
const API = 'https://xhj8pg-ir.myshopify.com/admin/api/2025-10/graphql.json';

function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const Q = `query ($ids: [ID!]!) { nodes(ids: $ids) { ... on Product { id media(first: 60) { nodes { id ... on MediaImage { alt } } } } } }`;

(async () => {
  const rows = parseCsv(fs.readFileSync(root + '/stores/wardrobeclear/data/店铺/alt-2026-11-28/alt.csv', 'utf8').replace(/^\uFEFF/, ''));
  const data = rows.slice(1).filter((r) => r.length >= 4 && r[0]);
  const pids = [...new Set(data.map((r) => r[0]))];
  const expected = new Map();
  for (const r of data) expected.set(r[1], { pid: r[0], alt: r[3], pos: r[2] });
  const actual = new Map();
  for (let i = 0; i < pids.length; i += 5) {
    const chunk = pids.slice(i, i + 5).map((p) => 'gid://shopify/Product/' + p);
    const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: Q, variables: { ids: chunk } }) });
    const j = await r.json();
    if (j.errors) { console.log('ERR ' + JSON.stringify(j.errors).slice(0, 300)); }
    for (const n of (j.data.nodes || [])) for (const m of n.media.nodes) actual.set(m.id, m.alt || '');
    await new Promise((s) => setTimeout(s, 250));
  }
  let ok = 0, bad = [], missing = 0, nonemptyUnexpected = 0;
  for (const [imgId, e] of expected) {
    if (!actual.has(imgId)) { missing++; continue; }
    if (actual.get(imgId) === e.alt) ok++;
    else bad.push({ imgId, pos: e.pos, exp: e.alt.slice(0, 60), got: String(actual.get(imgId)).slice(0, 60) });
  }
  const extras = [...actual.entries()].filter(([id, v]) => v && !expected.has(id));
  console.log(JSON.stringify({ csv_rows: data.length, unique_images: expected.size, unique_products: pids.length, actual_images: actual.size, match: ok, mismatch: bad.length, missing, extras_nonempty: extras.length, sample_bad: bad.slice(0, 3) }, null, 1));
  fs.writeFileSync(root + '/stores/wardrobeclear/data/店铺/alt-2026-11-28/verify-alt-independent.json', JSON.stringify({ at: new Date().toISOString(), ok, mismatch: bad.length, missing, csv_rows: data.length, unique_images: expected.size, bad: bad.slice(0, 20) }, null, 1), 'utf8');
})();
