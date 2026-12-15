const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const SHOP = 'xhj8pg-ir.myshopify.com';
const API = `https://${SHOP}/admin/api/2025-10`;
const outDir = __dirname;

async function gql(query, variables) {
  const r = await fetch(`${API}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': tok },
    body: JSON.stringify({ query, variables })
  });
  const j = await r.json();
  if (j.errors) throw new Error('GQL ' + JSON.stringify(j.errors).slice(0, 300));
  return j.data;
}

function blankStats(html) {
  const s = html || '';
  const pats = {
    empty_p: /<p[^>]*>\s*(?:<br\s*\/?>|&nbsp;|\u00a0|\s)*<\/p>/gi,
    empty_div: /<div[^>]*>\s*<\/div>/gi,
    br_runs: /(?:<br\s*\/?>\s*){2,}/gi,
    nbsp_only: /&nbsp;/gi,
    empty_span: /<span[^>]*>\s*<\/span>/gi,
    fixed_height: /height\s*:\s*(\d{2,4})px/gi,
    empty_table: /<table[^>]*>\s*<\/table>/gi
  };
  const res = {};
  for (const [k, re] of Object.entries(pats)) res[k] = (s.match(re) || []).length;
  res.leading_empty = /^\s*(?:<p[^>]*>\s*(?:<br\s*\/?>|&nbsp;|\s)*<\/p>\s*)+/i.test(s);
  res.len = s.length;
  return res;
}

async function main() {
  const summary = {};

  // 1) the new product
  const q1 = `query { products(first: 3, query: "title:*Shapewear*") { nodes { id handle title templateSuffix status descriptionHtml featuredImage { url } images(first: 30) { nodes { id url width height } } } } }`;
  const d1 = await gql(q1);
  const prods = d1.products.nodes;
  console.log('=== shapewear matches: ' + prods.length);
  for (const p of prods) {
    const bs = blankStats(p.descriptionHtml);
    console.log(`- ${p.handle} | ${p.title} | status=${p.status} | templateSuffix=${JSON.stringify(p.templateSuffix)} | images=${p.images.nodes.length} | descLen=${p.descriptionHtml.length}`);
    console.log('  blanks=' + JSON.stringify(bs));
    console.log('  imgSizes=' + JSON.stringify(p.images.nodes.slice(0, 6).map((i) => `${i.width}x${i.height}`)));
  }
  fs.writeFileSync(path.join(outDir, 'shapewear.json'), JSON.stringify(prods, null, 2), 'utf8');

  // 2) all products blank stats
  let all = [], cursor = null, pages = 0;
  do {
    const q = `query($c: String) { products(first: 50, after: $c) { pageInfo { hasNextPage endCursor } nodes { id handle title descriptionHtml } } }`;
    const d = await gql(q, { c: cursor });
    all = all.concat(d.products.nodes);
    cursor = d.products.pageInfo.hasNextPage ? d.products.pageInfo.endCursor : null;
    pages++;
  } while (cursor && pages < 10);
  const rows = all.map((p) => ({ handle: p.handle, title: p.title, ...blankStats(p.descriptionHtml) }));
  const withEmptyP = rows.filter((r) => r.empty_p > 0).length;
  const withBrRuns = rows.filter((r) => r.br_runs > 0).length;
  const withLeading = rows.filter((r) => r.leading_empty).length;
  const zeroLen = rows.filter((r) => r.len === 0).length;
  console.log('\n=== all products: ' + rows.length);
  console.log(`empty_p>0: ${withEmptyP} | br_runs>0: ${withBrRuns} | leading_empty: ${withLeading} | descLen=0: ${zeroLen}`);
  const top = rows.slice().sort((a, b) => (b.empty_p + b.br_runs) - (a.empty_p + a.br_runs)).slice(0, 8);
  for (const r of top) console.log(`  ${r.handle.slice(0, 52).padEnd(54)} len=${String(r.len).padStart(5)} empty_p=${r.empty_p} br=${r.br_runs} nbsp=${r.nbsp_only} fh=${r.fixed_height}`);
  fs.writeFileSync(path.join(outDir, 'desc-blank-stats.json'), JSON.stringify(rows, null, 2), 'utf8');

  // 3) homepage template
  const r = await fetch(`${API}/themes/190232166633/assets.json?asset%5Bkey%5D=templates%2Findex.json`, { headers: { 'X-Shopify-Access-Token': tok } });
  const aj = await r.json();
  fs.writeFileSync(path.join(outDir, 'index.json'), aj.asset.value, 'utf8');
  const j = JSON.parse(aj.asset.value);
  console.log('\n=== index.json order: ' + JSON.stringify(j.order));
  for (const [k, s] of Object.entries(j.sections || {})) {
    const st = s.settings || {};
    const pick = {};
    for (const kk of ['collection', 'products_to_show', 'limit', 'columns', 'title', 'heading', 'layout', 'display_type']) if (kk in st) pick[kk] = st[kk];
    console.log(`  ${k} type=${s.type} settings=${JSON.stringify(pick).slice(0, 260)}`);
    if (s.block_order && s.block_order.length) console.log(`     block_order(len=${s.block_order.length}) first5=${JSON.stringify(s.block_order.slice(0, 5))}`);
  }
  summary.pages = pages;
  console.log('\nsaved to ' + outDir);
}
main().catch((e) => { console.log('ERR ' + e.message); process.exit(3); });
