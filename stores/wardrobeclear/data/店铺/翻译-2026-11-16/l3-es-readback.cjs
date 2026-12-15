// 回读：es 试点落地情况（只读）
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const TOKEN = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const GQL = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const H = { 'X-Shopify-Access-Token': TOKEN, 'Content-Type': 'application/json' };
const gql = async (q, v) => {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(GQL, { method: 'POST', headers: H, body: JSON.stringify({ query: q, variables: v }) });
    const j = await r.json();
    if (j.errors) { if (/throttl/i.test(JSON.stringify(j.errors)) && i < 4) { await new Promise(s => setTimeout(s, 3000 * (i + 1))); continue; } throw new Error(JSON.stringify(j.errors)); }
    return j.data;
  }
  throw new Error('retry exhausted');
};
const Q = `query($id: ID!, $l: String!){ translatableResource(resourceId:$id){ resourceId translations(locale:$l){ key value outdated } } }`;
const LOC = 'es';

(async () => {
  const mf = JSON.parse(fs.readFileSync(path.join(__dirname, 'es/manifest-pilot.json'), 'utf8'));
  const ids = [...new Set([...(mf.items || []).map(x => x.resourceId), ...(mf.bodies || []).map(x => x.resourceId)])];
  const per = [];
  for (const id of ids) {
    const d = await gql(Q, { id, l: LOC });
    const tr = d.translatableResource.translations || [];
    per.push({ id, kind: id.split('/')[3], keys: tr.map(x => x.key), n: tr.length, outdated: tr.filter(x => x.outdated).length });
  }
  // 全店范围：商品/页面 有多少资源已有 es 翻译
  const p = await gql(`{ products(first:60){ nodes{ id } } pages(first:20){ nodes{ id } } collections(first:20){ nodes{ id } } }`, {});
  const cnt = async (list) => { let n = 0; for (const x of list) { const d = await gql(Q, { id: x.id, l: LOC }); if ((d.translatableResource.translations || []).length) n++; } return { with: n, total: list.length }; };
  const products = await cnt(p.products.nodes);
  const pages = await cnt(p.pages.nodes);
  const collections = await cnt(p.collections.nodes);

  // 三条正文抽样
  const samples = [];
  for (const id of ids.filter(x => x.includes('Product') || x.includes('Page')).slice(0, 3)) {
    const d = await gql(Q, { id, l: LOC });
    const body = (d.translatableResource.translations || []).find(x => x.key === 'body_html');
    if (body) samples.push({ id, head: body.value.replace(/\s+/g, ' ').slice(0, 220), len: body.value.length });
  }
  const out = { at: new Date().toISOString(), locale: LOC, per: per.filter(x => x.n > 0).concat(per.filter(x => x.n === 0)), products, pages, collections, samples };
  fs.writeFileSync(path.join(__dirname, 'l3-es-readback.json'), JSON.stringify(out, null, 1), 'utf8');
  console.log('商品有 es 译文:', products.with + '/' + products.total, '| 页面:', pages.with + '/' + pages.total, '| 集合:', collections.with + '/' + collections.total);
  per.forEach(x => console.log(' ', x.kind, x.id.split('/').pop(), 'keys=' + (x.keys.join(',') || '-'), 'outdated=' + x.outdated));
  console.log('--- 正文抽样 ---');
  samples.forEach(s => console.log('[' + s.id.split('/').pop() + '] len=' + s.len + ' :: ' + s.head));
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
