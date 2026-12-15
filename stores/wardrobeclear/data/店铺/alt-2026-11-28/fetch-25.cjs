const fs = require('fs');
const path = require('path');
const root = 'C:/Users/zachary.liu/Desktop/6/2026shopify';
const dir = root + '/stores/wardrobeclear/data/店铺/alt-2026-11-28';
const outDir = path.join(dir, 'vision-25');
fs.mkdirSync(outDir, { recursive: true });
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
async function gql(q, v) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q, variables: v }) });
  return r.json();
}
(async () => {
  const csv = parseCsv(fs.readFileSync(dir + '/alt.csv', 'utf8').replace(/^\uFEFF/, '')).slice(1).filter((r) => r[0]);
  const bk = JSON.parse(fs.readFileSync(path.join(dir, 'backup-alt.json'), 'utf8').replace(/^\uFEFF/, ''));
  const oldIds = new Set(bk.map((x) => x.image_id));
  const target = csv.filter((r) => !oldIds.has(r[1]));
  console.log('csv=' + csv.length + ' backup=' + bk.length + ' targets_25=' + target.length);
  // 拉媒体 url
  const ids = target.map((r) => r[1]);
  const urlById = {};
  for (let i = 0; i < ids.length; i += 20) {
    const chunk = ids.slice(i, i + 20);
    const r = await gql(`query ($ids: [ID!]!) { nodes(ids: $ids) { ... on MediaImage { id image { url } } } }`, { ids: chunk });
    for (const n of r.data.nodes) urlById[n.id] = n.image.url;
    await new Promise((s) => setTimeout(s, 250));
  }
  const manifest = [];
  for (let k = 0; k < target.length; k++) {
    const r = target[k];
    const u0 = urlById[r[1]];
    const u = u0 + (u0.includes('?') ? '&' : '?') + 'width=900';
    const res = await fetch(u);
    const buf = Buffer.from(await res.arrayBuffer());
    const name = String(k + 1).padStart(2, '0') + '.jpg';
    fs.writeFileSync(path.join(outDir, name), buf);
    manifest.push({ n: k + 1, file: name, product_id: r[0], image_id: r[1], pos: r[2], handle: r[6] || '', cur_alt: r[3], cur_source: r[5], bytes: buf.length });
    console.log(name + ' ' + res.status + ' ' + buf.length + 'B pos=' + r[2] + ' src=' + r[5] + ' cur="' + r[3].slice(0, 40) + '"');
    await new Promise((s) => setTimeout(s, 300));
  }
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 1), 'utf8');
})();
