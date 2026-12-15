// D10 步骤 0：introspection — 找到「配送 zone 国家」与「Markets 国家」的正确字段路径
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8'));
const H = { 'X-Shopify-Access-Token': tok.access_token, 'Content-Type': 'application/json' };
const GQL = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const g = async (q, v) => {
  const r = await fetch(GQL, { method: 'POST', headers: H, body: JSON.stringify({ query: q, variables: v || {} }) });
  return r.json();
};
const T = `query($n:String!){ __type(name:$n){ name kind fields(includeDeprecated:true){ name isDeprecated type{ kind name ofType{ kind name } } } } }`;
const fmt = t => t.name || (t.ofType && (t.ofType.name || t.kind)) || t.kind;

(async () => {
  const out = {};
  for (const n of ['DeliveryProfile', 'DeliveryProfileLocationGroup', 'DeliveryLocationGroupZone', 'DeliveryZone', 'Market', 'MarketRegion', 'MarketRegionCountry', 'Country', 'CountryDisplay']) {
    out[n] = await g(T, { n });
  }
  fs.writeFileSync(path.join(__dirname, 'd10-introspect.json'), JSON.stringify(out, null, 2), 'utf8');
  for (const [n, r] of Object.entries(out)) {
    const t = r.data && r.data.__type;
    if (!t) { console.log(n + ': 不存在'); continue; }
    console.log(n + ' (' + t.kind + '):');
    for (const f of t.fields || []) console.log('  ' + f.name + ': ' + fmt(f.type) + (f.isDeprecated ? ' [dep]' : ''));
  }
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
