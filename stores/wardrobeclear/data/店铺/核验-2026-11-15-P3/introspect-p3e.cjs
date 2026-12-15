// INPUT_OBJECT 要用 inputFields；查 ProductUpdateInput / OptionUpdateInput 的字段
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8'));
const H = { 'X-Shopify-Access-Token': tok.access_token, 'Content-Type': 'application/json' };
const GQL = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const g = async (q, v) => {
  const r = await fetch(GQL, { method: 'POST', headers: H, body: JSON.stringify({ query: q, variables: v || {} }) });
  return r.json();
};
const Q = `query($n:String!){ __type(name:$n){ name kind inputFields(includeDeprecated:true){ name isDeprecated type{ kind name ofType{ kind name } } } } }`;
(async () => {
  const res = {};
  for (const tn of ['ProductUpdateInput', 'OptionUpdateInput', 'OptionValueInput', 'ProductOptionUpdateVariantStrategy']) {
    const r = await g(Q, { n: tn });
    const t = r.data && r.data.__type;
    res[tn] = r;
    if (!t) { console.log(tn + ': 不存在'); continue; }
    if (t.kind === 'ENUM') { console.log(tn + ': ENUM'); continue; }
    const list = t.inputFields || t.enumValues || [];
    console.log(tn + ' (' + t.kind + ', ' + list.length + ' 项):');
    for (const f of list) {
      const ty = f.type.name || (f.type.ofType && f.type.ofType.name) || f.type.kind;
      console.log('  ' + f.name + ': ' + ty + (f.isDeprecated ? '  [deprecated]' : ''));
    }
  }
  fs.writeFileSync(path.join(__dirname, 'p3-inputfields.json'), JSON.stringify(res, null, 2), 'utf8');
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
