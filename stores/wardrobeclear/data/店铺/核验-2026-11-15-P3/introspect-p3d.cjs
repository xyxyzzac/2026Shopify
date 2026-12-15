// 打印 p3-introspect.json 的错误与 productOptionUpdate 参数
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8'));
const H = { 'X-Shopify-Access-Token': tok.access_token, 'Content-Type': 'application/json' };
const GQL = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const g = async (q, v) => {
  const r = await fetch(GQL, { method: 'POST', headers: H, body: JSON.stringify({ query: q, variables: v || {} }) });
  return r.json();
};
(async () => {
  const prev = JSON.parse(fs.readFileSync(path.join(__dirname, 'p3-introspect.json'), 'utf8'));
  for (const k of ['ProductUpdateInput', 'OptionInput', 'OptionUpdateInput']) {
    console.log('=== ' + k + ' ===');
    console.log(JSON.stringify(prev[k]).slice(0, 400));
  }
  const q = `{ __type(name:"Mutation"){ fields{ name args { name type { kind name ofType{kind name} } } } } }`;
  const r = await g(q);
  for (const n of ['productOptionUpdate', 'productOptionsCreate', 'productUpdate']) {
    const f = (r.data.__type.fields || []).find(x => x.name === n);
    if (f) console.log(n + '(' + f.args.map(a => a.name + ':' + (a.type.name || (a.type.ofType && a.type.ofType.name) || a.type.kind)).join(', ') + ')');
  }
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
