const fs = require('fs');
const root = 'C:/Users/zachary.liu/Desktop/6/2026shopify';
const tok = JSON.parse(fs.readFileSync(root + '/.tools/secrets/store-token.json', 'utf8')).access_token;
const API = 'https://xhj8pg-ir.myshopify.com/admin/api/2025-10/graphql.json';
const dir = root + '/stores/wardrobeclear/data/店铺/alt-2026-11-28';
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
async function gql(q, v) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q, variables: v }) });
  return r.json();
}
(async () => {
  const csv = parseCsv(fs.readFileSync(dir + '/alt.csv', 'utf8').replace(/^\uFEFF/, '')).slice(1).filter((r) => r[0]);
  const inCsv = new Set(csv.map((r) => r[1]));
  let cursor = null, products = [];
  for (;;) {
    const r = await gql(`query ($c: String) { products(first: 50, after: $c) { pageInfo { hasNextPage endCursor } nodes { handle title media(first: 60) { nodes { id alt } } } } }`, { c: cursor });
    products = products.concat(r.data.products.nodes);
    if (!r.data.products.pageInfo.hasNextPage) break;
    cursor = r.data.products.pageInfo.endCursor;
    await new Promise((s) => setTimeout(s, 250));
  }
  const extras = [];
  for (const p of products) for (const m of p.media.nodes) if (!inCsv.has(m.id)) extras.push({ handle: p.handle, id: m.id, alt: m.alt });
  console.log('csv=' + csv.length + ' media=' + products.reduce((a, p) => a + p.media.nodes.length, 0) + ' notInCsv=' + extras.length);
  extras.forEach((e, i) => console.log((i + 1) + ' ' + e.handle.slice(0, 40) + ' alt="' + String(e.alt || '') + '"'));
  fs.writeFileSync(dir + '/extras-not-in-csv.json', JSON.stringify(extras, null, 1), 'utf8');
})();
