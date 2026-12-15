// 只读：Mutation 里菜单/集合改名字段的真实参数
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const TOKEN = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const GQL = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const H = { 'X-Shopify-Access-Token': TOKEN, 'Content-Type': 'application/json' };
const gql = async (q, v) => { const r = await fetch(GQL, { method: 'POST', headers: H, body: JSON.stringify({ query: q, variables: v }) }); const j = await r.json(); if (j.errors) throw new Error(JSON.stringify(j.errors)); return j.data; };

(async () => {
  const d = await gql(`{ __type(name:"Mutation"){ fields{ name args{ name type{ kind name ofType{ kind name } } } } } }`, {});
  const want = ['menuUpdate', 'collectionUpdate', 'menuCreate', 'translationsRegister'];
  for (const f of (d.__type.fields || [])) {
    if (!want.includes(f.name)) continue;
    console.log(f.name + '(' + f.args.map(a => `${a.name}: ${a.type.name || (a.type.ofType && a.type.ofType.name) || a.type.kind}`).join(', ') + ')');
  }
  const menuType = await gql(`{ __type(name:"Menu"){ fields{ name } } }`, {});
  console.log('Menu fields:', (menuType.__type.fields || []).map(f => f.name).join(','));
  const m = await gql(`{ menus(first:10){ nodes{ id handle title items{ id title } } } }`, {});
  m.menus.nodes.forEach(n => console.log('menu', n.handle, JSON.stringify(n.title), 'items=' + n.items.length));
  const c = await gql(`{ collections(first:20){ nodes{ id handle title } } }`, {});
  c.collections.nodes.forEach(n => console.log('collection', n.handle, JSON.stringify(n.title)));
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
