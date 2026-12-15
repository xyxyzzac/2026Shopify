// D7 索引变体数校准：后台只读拉全部商品的 variantsCount，与 产品事实库/_索引.md 逐行比
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const SHOP = 'xhj8pg-ir.myshopify.com';
const API = '2024-10';
const tokenFile = path.join(ROOT, '.tools/secrets/store-token.json');
const tok = JSON.parse(fs.readFileSync(tokenFile, 'utf8'));
const TOKEN = tok.access_token || tok.accessToken;
if (!TOKEN) throw new Error('no access_token in ' + tokenFile);

async function gql(query, variables) {
  for (let attempt = 1; attempt <= 6; attempt++) {
    const res = await fetch(`https://${SHOP}/admin/api/${API}/graphql.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': TOKEN },
      body: JSON.stringify({ query, variables }),
    });
    if (res.status === 429) {
      const wait = 300000;
      console.log(`429 限流，等待 ${wait / 1000}s（第 ${attempt} 次）`);
      await new Promise(r => setTimeout(r, wait));
      continue;
    }
    const text = await res.text();
    let json;
    try { json = JSON.parse(text); } catch (e) {
      throw new Error(`HTTP ${res.status} 非 JSON: ${text.slice(0, 200)}`);
    }
    if (json.errors) throw new Error('GraphQL errors: ' + JSON.stringify(json.errors).slice(0, 500));
    return { status: res.status, json };
  }
  throw new Error('429 退避 6 次仍失败');
}

(async () => {
  const Q = `query($cursor: String) {
    products(first: 100, after: $cursor) {
      pageInfo { hasNextPage endCursor }
      nodes { id handle title variantsCount { count } options { name optionValues { name } } }
    }
  }`;
  let cursor = null, all = [], pages = 0;
  while (true) {
    const { status, json } = await gql(Q, { cursor });
    if (status !== 200) throw new Error('HTTP ' + status);
    const p = json.data.products;
    pages++;
    all.push(...p.nodes);
    if (!p.pageInfo.hasNextPage) break;
    cursor = p.pageInfo.endCursor;
  }
  const measuredAt = new Date().toISOString();
  fs.writeFileSync(path.join(OUT, 'admin-variants-all.json'),
    JSON.stringify({ measuredAt, shop: SHOP, apiVersion: API, pages, productCount: all.length, products: all }, null, 2), 'utf8');

  const idxPath = path.join(ROOT, 'stores/wardrobeclear/产品事实库/_索引.md');
  const idxLines = fs.readFileSync(idxPath, 'utf8').split(/\r?\n/);
  const byHandle = new Map(all.map(p => [p.handle, p]));
  const rows = [];
  for (let i = 0; i < idxLines.length; i++) {
    const line = idxLines[i];
    if (!/^\|\s*`/.test(line)) continue;
    const cells = line.split('|').map(s => s.trim());
    // cells[0] 空, [1] handle, [2] 标题, [3] 价格, [4] 划线价, [5] 变体, [6] 图片, [7] 描述长度, [8] 问题数
    const handle = cells[1].replace(/`/g, '');
    const idxVariants = parseInt(cells[5], 10);
    const p = byHandle.get(handle);
    rows.push({
      lineNo: i + 1,
      handle,
      indexVariants: idxVariants,
      adminVariants: p ? p.variantsCount.count : null,
      title: p ? p.title : null,
      options: p ? p.options.map(o => `${o.name}(${o.optionValues.length})`).join(' × ') : null,
      status: !p ? 'NOT_IN_ADMIN' : (p.variantsCount.count === idxVariants ? 'SAME' : 'DIFF'),
    });
  }
  fs.writeFileSync(path.join(OUT, 'index-variants-compare.json'),
    JSON.stringify({ measuredAt, pages, adminProductCount: all.length, indexRows: rows.length, rows }, null, 2), 'utf8');

  const diff = rows.filter(r => r.status === 'DIFF');
  const same = rows.filter(r => r.status === 'SAME');
  const missing = rows.filter(r => r.status === 'NOT_IN_ADMIN');
  console.log(`后台商品=${all.length}（${pages} 页）  索引行=${rows.length}  一致=${same.length}  不一致=${diff.length}  后台无此 handle=${missing.length}`);
  for (const r of diff) console.log(`  DIFF ${r.handle.slice(0, 40)} :${r.lineNo} 索引 ${r.indexVariants} -> 后台 ${r.adminVariants}  [${r.options}]`);
  for (const r of missing) console.log(`  MISSING ${r.handle}`);
})();
