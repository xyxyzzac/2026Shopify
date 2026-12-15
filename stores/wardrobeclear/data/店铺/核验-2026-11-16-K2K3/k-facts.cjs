// K2/K3 前置只读：Markets 地区清单（含 region id）+ 店铺政策正文 + 相关 mutation 形态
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

const REGIONS = `query($cursor: String) {
  markets(first: 5) {
    nodes {
      id name handle primary type status
      regions(first: 250, after: $cursor) {
        pageInfo { hasNextPage endCursor }
        nodes { id ... on MarketRegionCountry { code name } }
      }
    }
  }
}`;

const POLICIES = `query {
  shop {
    name
    shopPolicies { id type url body }
  }
}`;

(async () => {
  // 1) Markets + 全部 region id（分页拉全）
  const marketsMeta = [];
  let cursor = null, all = [], guard = 0;
  do {
    const r = await g(REGIONS, { cursor });
    if (!r.json.data || !r.json.data.markets) throw new Error('markets 读失败: ' + JSON.stringify(r.json).slice(0, 300));
    const m = r.json.data.markets.nodes[0];
    if (!marketsMeta.length) marketsMeta.push({ id: m.id, name: m.name, handle: m.handle, primary: m.primary, type: m.type, status: m.status });
    for (const n of m.regions.nodes) all.push(n);
    cursor = m.regions.pageInfo.hasNextPage ? m.regions.pageInfo.endCursor : null;
    guard++;
  } while (cursor && guard < 10);
  fs.writeFileSync(path.join(OUT, 'k2-markets-regions-raw.json'), JSON.stringify({ at: new Date().toISOString(), market: marketsMeta[0], regionsCount: all.length, regions: all }, null, 2), 'utf8');
  console.log('market: ' + JSON.stringify(marketsMeta[0]));
  console.log('region 总数=' + all.length + '  带 id 的=' + all.filter(x => x.id).length + '  首个=' + JSON.stringify(all[0]));

  // 2) 店铺政策正文
  const p = await g(POLICIES);
  fs.writeFileSync(path.join(OUT, 'k3-shop-policies-raw.json'), JSON.stringify(p, null, 2), 'utf8');
  if (p.json.data && p.json.data.shop && p.json.data.shop.shopPolicies) {
    for (const sp of p.json.data.shop.shopPolicies) {
      console.log('  policy ' + sp.type + ' id=' + sp.id + ' url=' + sp.url + ' bodyLen=' + (sp.body || '').length);
    }
  } else {
    console.log('政策读不到: ' + JSON.stringify(p.json).slice(0, 400));
  }

  // 3) mutation 形态
  const M = await g(`{ __type(name:"Mutation"){ fields(includeDeprecated:true){ name args{ name type{ kind name ofType{ kind name } } } } } }`);
  for (const n of ['marketRegionsDelete', 'marketUpdate', 'marketCreate', 'shopPolicyUpdate', 'marketRegionsCreate']) {
    const f = (M.json.data.__type.fields || []).find(x => x.name === n);
    console.log(n + (f ? '(' + f.args.map(a => a.name + ':' + (a.type.name || (a.type.ofType && a.type.ofType.name) || a.type.kind)).join(', ') + ')' : ': 不存在'));
  }
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
