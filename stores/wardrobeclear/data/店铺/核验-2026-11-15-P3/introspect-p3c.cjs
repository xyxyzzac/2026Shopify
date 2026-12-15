// P3 前置：查 productUpdate 输入类型与 option 相关 mutation，结果原样落盘
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8'));
const H = { 'X-Shopify-Access-Token': tok.access_token, 'Content-Type': 'application/json' };
const GQL = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const g = async (q, v) => {
  const r = await fetch(GQL, { method: 'POST', headers: H, body: JSON.stringify({ query: q, variables: v || {} }) });
  return r.json();
};
const typeQ = `query($n:String!){ __type(name:$n){ name fields(includeDeprecated:true){ name isDeprecated type{ kind name ofType{ kind name } } } } }`;

(async () => {
  const out = {};
  for (const tn of ['ProductUpdateInput', 'OptionInput', 'OptionUpdateInput']) {
    out[tn] = await g(typeQ, { n: tn });
  }
  const mut = await g(`{ __type(name:"Mutation"){ fields(includeDeprecated:true){ name } } }`);
  out.optionMutations = (mut.data && mut.data.__type && mut.data.__type.fields ? mut.data.__type.fields : [])
    .map(f => f.name).filter(n => /option/i.test(n));
  fs.writeFileSync(path.join(__dirname, 'p3-introspect.json'), JSON.stringify(out, null, 2), 'utf8');

  for (const tn of ['ProductUpdateInput', 'OptionInput', 'OptionUpdateInput']) {
    const t = out[tn] && out[tn].data && out[tn].data.__type;
    if (!t) { console.log(tn + ': 类型不存在'); continue; }
    console.log(tn + ':');
    for (const f of t.fields || []) {
      const ty = f.type.name || (f.type.ofType && f.type.ofType.name) || f.type.kind;
      console.log('  ' + f.name + ': ' + ty + (f.isDeprecated ? '  [deprecated]' : ''));
    }
  }
  console.log('\n含 option 的 mutation: ' + (out.optionMutations || []).join(', '));
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
