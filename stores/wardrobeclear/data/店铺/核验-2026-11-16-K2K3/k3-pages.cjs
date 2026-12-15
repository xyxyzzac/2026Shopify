// 查 /pages/shipping-policy 是独立 Page 还是政策页镜像；并列出所有含 shipping 的 page
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const tok = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8'));
const H = { 'X-Shopify-Access-Token': tok.access_token, 'Content-Type': 'application/json' };
const GQL = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const g = async (q, v) => {
  const r = await fetch(GQL, { method: 'POST', headers: H, body: JSON.stringify({ query: q, variables: v || {} }) });
  return { status: r.status, json: await r.json() };
};
(async () => {
  const r = await g(`query { pages(first: 50) { nodes { id handle title isPublished updatedAt body } } }`);
  fs.writeFileSync(path.join(OUT, 'k3-pages-raw.json'), JSON.stringify(r.json, null, 2), 'utf8');
  if (!r.json.data) { console.log('读不到 pages: ' + JSON.stringify(r.json).slice(0, 300)); return; }
  const nodes = r.json.data.pages.nodes;
  console.log('page 总数=' + nodes.length);
  for (const p of nodes) {
    const hit = /worldwide/i.test(p.body || '');
    if (/shipping|deliver|policy/i.test(p.handle) || hit) {
      console.log('  ' + p.handle + ' | ' + p.title + ' | published=' + p.isPublished + ' | bodyLen=' + (p.body || '').length + ' | 含worldwide=' + hit);
    }
  }
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
