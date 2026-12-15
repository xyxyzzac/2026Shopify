// 487 条商品图 alt 写入（WC）——按商品 34 批串行，批内并发 2，批间 1s
// 用法：node apply-alt.cjs            -> dry-run（只读 + 计划，不写）
//       node apply-alt.cjs --allow-mutations  -> 真写
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const SHOP = 'xhj8pg-ir.myshopify.com';
const API = `https://${SHOP}/admin/api/2025-10`;
const dir = __dirname;
const ALLOW = process.argv.includes('--allow-mutations');
const CSV = path.join(dir, 'alt.csv');
const APPROVAL = '董事长批 A（CEO 转派 2026-11-28，群内原话「A 做」）；CEO 指定 34 批串行/并发 1-2/批间 1s';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function gql(query, variables, attempt = 0) {
  const r = await fetch(`${API}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': tok },
    body: JSON.stringify({ query, variables })
  });
  if (r.status === 429 || r.status === 430) {
    if (attempt >= 5) throw new Error('HTTP ' + r.status);
    const wait = 1000 * Math.pow(2, attempt);
    console.log(`  [429] wait ${wait}ms`);
    await sleep(wait);
    return gql(query, variables, attempt + 1);
  }
  if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + (await r.text()).slice(0, 200));
  const j = await r.json();
  if (j.errors) {
    const msg = JSON.stringify(j.errors);
    if (/THROTTLED/i.test(msg) && attempt < 5) {
      const wait = 1500 * Math.pow(2, attempt);
      console.log(`  [THROTTLED] wait ${wait}ms`);
      await sleep(wait);
      return gql(query, variables, attempt + 1);
    }
    throw new Error('GQL ' + msg.slice(0, 300));
  }
  return j.data;
}

// 极简 CSV 解析：支持引号包裹与双引号转义
function parseCsv(text) {
  const rows = [];
  let row = [], field = '', inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else inQ = false;
      } else field += c;
    } else if (c === '"') inQ = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (c === '\r') { /* skip */ }
    else field += c;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const MEDIA_Q = `query($ids: [ID!]!) { nodes(ids: $ids) { ... on Product { id media(first: 250) { nodes { id alt mediaContentType } } } } }`;

async function mediaOf(productIds) {
  const d = await gql(MEDIA_Q, { ids: productIds });
  const map = {};
  for (const n of d.nodes || []) {
    if (!n || !n.id) continue;
    map[n.id] = {};
    for (const m of n.media.nodes) map[n.id][m.id] = { alt: m.alt || '', type: m.mediaContentType };
  }
  return map;
}

const FILE_UPDATE = `mutation($files: [FileUpdateInput!]!) { fileUpdate(files: $files) { userErrors { field message } files { id ... on MediaImage { alt } } } }`;

async function writeAlt(imageId, alt) {
  const d = await gql(FILE_UPDATE, { files: [{ id: imageId, alt }] });
  const ue = d.fileUpdate.userErrors || [];
  if (ue.length) return { ok: false, errors: ue };
  const f = (d.fileUpdate.files || [])[0] || {};
  return { ok: true, alt: f.alt };
}

async function main() {
  const rowsAll = parseCsv(fs.readFileSync(CSV, 'utf8').replace(/^\uFEFF/, ''));
  const header = rowsAll[0];
  if (header[0] !== 'product_id') throw new Error('bad header: ' + header.join(','));
  const rows = rowsAll.slice(1).filter((r) => r.length >= 4 && r[0]).map((r) => ({
    product_id: r[0].trim(),
    image_id: r[1].trim(),
    pos: Number(r[2]),
    alt: r[3],
    len: Number(r[4] || r[3].length),
    source: r[5] || '',
    note: r[6] || ''
  }));
  console.log(`rows=${rows.length} products=${new Set(rows.map((r) => r.product_id)).size} allow=${ALLOW}`);
  if (ALLOW) console.log('APPROVAL: ' + APPROVAL);

  // 按商品分组，保持 csv 顺序（= 图位顺序）
  const byProduct = new Map();
  for (const r of rows) {
    if (!byProduct.has(r.product_id)) byProduct.set(r.product_id, []);
    byProduct.get(r.product_id).push(r);
  }
  const productIds = [...byProduct.keys()].map((id) => `gid://shopify/Product/${id}`);

  // 1) 备份当前 alt（全量）
  const before = {};
  for (let i = 0; i < productIds.length; i += 50) {
    const chunk = productIds.slice(i, i + 50);
    const m = await mediaOf(chunk);
    Object.assign(before, m);
    await sleep(300);
  }
  const backup = rows.map((r) => ({
    product_id: r.product_id, image_id: r.image_id, pos: r.pos,
    before_alt: (before[`gid://shopify/Product/${r.product_id}`] || {})[r.image_id] ?
      (before[`gid://shopify/Product/${r.product_id}`][r.image_id].alt || '') : null
  }));
  fs.writeFileSync(path.join(dir, 'backup-alt.json'), JSON.stringify(backup, null, 2), 'utf8');
  const missing = backup.filter((b) => b.before_alt === null).length;
  console.log(`backup written, missing(not found in product media)=${missing}`);

  const log = [];
  const plan = [];
  for (const [pid, items] of byProduct) {
    for (const r of items) {
      const cur = (before[`gid://shopify/Product/${pid}`] || {})[r.image_id];
      let action = 'write';
      if (!cur) action = 'error-missing';
      else if (cur.type && cur.type !== 'IMAGE') action = 'skip-nonimage';
      else if (cur.alt && cur.alt === r.alt) action = 'skip-same';
      else if (cur.alt && cur.alt !== r.alt) action = 'conflict';
      plan.push({ ...r, action, before_alt: cur ? cur.alt : null });
    }
  }
  const countBy = plan.reduce((a, p) => { a[p.action] = (a[p.action] || 0) + 1; return a; }, {});
  console.log('plan=' + JSON.stringify(countBy));

  if (!ALLOW) {
    fs.writeFileSync(path.join(dir, 'dry-run-plan.json'), JSON.stringify(plan, null, 2), 'utf8');
    console.log('DRY-RUN：未写入任何内容。计划已落 dry-run-plan.json');
    return;
  }

  // 2) 真写：按商品 34 批串行
  const batches = [...byProduct.entries()];
  let idx = 0;
  for (const [pid, items] of batches) {
    idx++;
    const todo = items.map((r) => plan.find((p) => p.image_id === r.image_id));
    let w = 0, s = 0, c = 0, e = 0;
    for (let i = 0; i < todo.length; i += 2) {
      const pair = todo.slice(i, i + 2);
      await Promise.all(pair.map(async (p) => {
        if (p.action !== 'write') {
          log.push({ product_id: pid, image_id: p.image_id, action: p.action, before: p.before_alt, after: p.before_alt, expected: p.alt, errors: [] });
          if (p.action === 'skip-same') s++; else if (p.action === 'conflict') c++; else e++;
          return;
        }
        try {
          const res = await writeAlt(p.image_id, p.alt);
          if (res.ok) {
            w++;
            log.push({ product_id: pid, image_id: p.image_id, action: 'write', before: p.before_alt, after: res.alt, expected: p.alt, errors: [] });
          } else {
            e++;
            log.push({ product_id: pid, image_id: p.image_id, action: 'error', before: p.before_alt, after: null, expected: p.alt, errors: res.errors });
          }
        } catch (err) {
          e++;
          log.push({ product_id: pid, image_id: p.image_id, action: 'error', before: p.before_alt, after: null, expected: p.alt, errors: [String(err.message).slice(0, 200)] });
        }
      }));
    }
    // 回读该商品
    await sleep(400);
    const m = await mediaOf([`gid://shopify/Product/${pid}`]);
    const cur = m[`gid://shopify/Product/${pid}`] || {};
    let ok = 0, bad = 0;
    for (const r of items) {
      const live = (cur[r.image_id] || {}).alt || '';
      if (live === r.alt) ok++; else bad++;
    }
    console.log(`[${String(idx).padStart(2)}/${batches.length}] ${pid} write=${w} skip=${s} conflict=${c} err=${e} readback=${ok}ok/${bad}bad`);
    if (idx < batches.length) await sleep(1000);
    fs.writeFileSync(path.join(dir, 'write-log.json'), JSON.stringify(log, null, 2), 'utf8');
  }

  // 3) 全量回读表（按 csv 顺序）
  const liveAll = {};
  for (let i = 0; i < productIds.length; i += 50) {
    Object.assign(liveAll, await mediaOf(productIds.slice(i, i + 50)));
    await sleep(300);
  }
  const readback = [];
  for (const [pid, items] of batches) {
    const gid = `gid://shopify/Product/${pid}`;
    for (const r of items) {
      const live = ((liveAll[gid] || {})[r.image_id] || {}).alt || '';
      readback.push({ product_id: pid, image_id: r.image_id, pos: r.pos, expected: r.alt, live, match: live === r.alt, len_expected: r.alt.length, len_live: live.length, source: r.source });
    }
  }
  fs.writeFileSync(path.join(dir, 'readback.json'), JSON.stringify(readback, null, 2), 'utf8');
  const csvOut = ['product_id,image_id,pos,match,len_expected,len_live,expected_alt,live_alt']
    .concat(readback.map((r) => [r.product_id, r.image_id, r.pos, r.match, r.len_expected, r.len_live, `"${r.expected.replace(/"/g, '""')}"`, `"${String(r.live).replace(/"/g, '""')}"`].join(',')))
    .join('\n');
  fs.writeFileSync(path.join(dir, 'readback.csv'), csvOut, 'utf8');

  const summary = {
    at: new Date().toISOString(),
    approval: APPROVAL,
    rows: rows.length,
    products: batches.length,
    write: log.filter((l) => l.action === 'write').length,
    skip_same: log.filter((l) => l.action === 'skip-same').length,
    conflict: log.filter((l) => l.action === 'conflict').length,
    error: log.filter((l) => l.action === 'error' || l.action === 'error-missing' || l.action === 'skip-nonimage').length,
    readback_ok: readback.filter((r) => r.match).length,
    readback_bad: readback.filter((r) => !r.match).length,
    mismatches: readback.filter((r) => !r.match).slice(0, 50)
  };
  fs.writeFileSync(path.join(dir, 'readback-summary.json'), JSON.stringify(summary, null, 2), 'utf8');
  console.log('SUMMARY ' + JSON.stringify({ ...summary, mismatches: summary.mismatches.length }));
}
main().catch((e) => { console.log('ERR ' + e.message); process.exit(3); });
