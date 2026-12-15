const fs = require('fs');
const root = 'C:/Users/zachary.liu/Desktop/6/2026shopify';
const dir = root + '/stores/wardrobeclear/data/店铺/alt-2026-11-28';
const tok = JSON.parse(fs.readFileSync(root + '/.tools/secrets/store-token.json', 'utf8')).access_token;
const API = 'https://xhj8pg-ir.myshopify.com/admin/api/2025-10/graphql.json';
function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) });
  return r.json();
}
(async () => {
  const rows = parseCsv(fs.readFileSync(dir + '/alt.csv', 'utf8').replace(/^\uFEFF/, '')).slice(1).filter((r) => r[0]);
  const src = {}; for (const r of rows) src[r[5]] = (src[r[5]] || 0) + 1;
  const ids = rows.map((r) => r[1]);
  const got = new Map();
  for (let i = 0; i < ids.length; i += 20) {
    const r = await gql(`query ($ids: [ID!]!) { nodes(ids: $ids) { ... on MediaImage { id alt } } }`, { ids: ids.slice(i, i + 20) });
    for (const n of r.data.nodes) got.set(n.id, n.alt || '');
    await new Promise((s) => setTimeout(s, 250));
  }
  let match = 0; const bad = []; let empty = 0;
  for (const r of rows) {
    const a = got.get(r[1]);
    if (a === undefined) { bad.push([r[1], 'NOT_FOUND']); continue; }
    if (!a.trim()) empty++;
    if (a === r[3]) match++; else bad.push([r[1], a.slice(0, 50), r[3].slice(0, 50)]);
  }
  console.log(JSON.stringify({ csv_rows: rows.length, unique_products: new Set(rows.map((r) => r[0])).size, sources: src, store_alts: got.size, match, mismatch: bad.length, store_empty_alt: empty, sample_bad: bad.slice(0, 3) }, null, 1));
  fs.writeFileSync(dir + '/verify-all-512.json', JSON.stringify({ at: new Date().toISOString(), csv_rows: rows.length, sources: src, match, mismatch: bad.length, store_empty_alt: empty }, null, 1), 'utf8');
})();
