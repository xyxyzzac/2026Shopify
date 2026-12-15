// 把 25 条 vision alt 合并进 alt.csv，并写入店铺（fileUpdate files），再独立回读
const fs = require('fs');
const path = require('path');
const root = 'C:/Users/zachary.liu/Desktop/6/2026shopify';
const dir = root + '/stores/wardrobeclear/data/店铺/alt-2026-11-28';
const vdir = path.join(dir, 'vision-25');
const APPLY = process.argv.includes('--allow-mutations');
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
const q = (s) => '"' + String(s).replace(/"/g, '""') + '"';
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) });
  return r.json();
}
(async () => {
  const alts = JSON.parse(fs.readFileSync(path.join(vdir, 'alts.json'), 'utf8'));
  const man = JSON.parse(fs.readFileSync(path.join(vdir, 'manifest.json'), 'utf8'));
  const raw = fs.readFileSync(path.join(dir, 'alt.csv'), 'utf8').replace(/^\uFEFF/, '');
  const rows = parseCsv(raw);
  const header = rows[0];
  const body = rows.slice(1).filter((r) => r[0]);
  console.log('header=' + header.join('|') + ' rows=' + body.length);
  const byId = new Map(man.map((m) => [m.image_id, m.n]));
  const updates = [];
  let changed = 0;
  for (const r of body) {
    const n = byId.get(r[1]);
    if (!n) continue;
    const key = String(n).padStart(2, '0');
    const text = alts[key];
    if (!text) { console.log('MISSING_ALT ' + key); continue; }
    if (r[3] !== text) { r[3] = text; r[4] = String(text.length); r[5] = 'vision'; changed++; }
    r[6] = 'vision-2026-11-28';
    updates.push({ image_id: r[1], alt: text });
  }
  console.log('matched=' + updates.length + ' changed=' + changed);
  // 写回 CSV（备份原件）
  fs.copyFileSync(path.join(dir, 'alt.csv'), path.join(dir, 'alt.csv.bak-before-vision25'));
  const out = [header.map(q).join(',')].concat(body.map((r) => r.map(q).join(','))).join('\n') + '\n';
  fs.writeFileSync(path.join(dir, 'alt.csv'), '\ufeff' + out, 'utf8');
  console.log('csv_written rows=' + body.length);
  if (!APPLY) { console.log('DRY_RUN (need --allow-mutations)'); return; }
  // 写店铺
  const M = `mutation ($files: [FileUpdateInput!]!) { fileUpdate(files: $files) { userErrors { field message } files { id ... on MediaImage { alt } } } }`;
  let ok = 0; const errs = [];
  for (const u of updates) {
    const r = await gql(M, { files: [{ id: u.image_id, alt: u.alt }] });
    if (r.errors) { errs.push([u.image_id, JSON.stringify(r.errors).slice(0, 160)]); }
    else {
      const ue = r.data.fileUpdate.userErrors;
      if (ue && ue.length) errs.push([u.image_id, JSON.stringify(ue).slice(0, 160)]);
      else ok++;
    }
    await new Promise((s) => setTimeout(s, 220));
  }
  console.log('WROTE ok=' + ok + ' err=' + errs.length);
  if (errs.length) console.log(JSON.stringify(errs.slice(0, 5)));
  // 独立回读
  const ids = updates.map((u) => u.image_id);
  const got = new Map();
  for (let i = 0; i < ids.length; i += 20) {
    const r = await gql(`query ($ids: [ID!]!) { nodes(ids: $ids) { ... on MediaImage { id alt } } }`, { ids: ids.slice(i, i + 20) });
    for (const n of r.data.nodes) got.set(n.id, n.alt);
    await new Promise((s) => setTimeout(s, 250));
  }
  let match = 0; const bad = [];
  for (const u of updates) { if (got.get(u.image_id) === u.alt) match++; else bad.push([u.image_id, got.get(u.image_id), u.alt]); }
  console.log(JSON.stringify({ readback: { total: updates.length, match, mismatch: bad.length, sample_bad: bad.slice(0, 2) } }, null, 1));
  fs.writeFileSync(path.join(vdir, 'vision-write-result.json'), JSON.stringify({ at: new Date().toISOString(), ok, err: errs, total: updates.length, match, mismatch: bad.length, bad: bad.slice(0, 10) }, null, 1), 'utf8');
})();
