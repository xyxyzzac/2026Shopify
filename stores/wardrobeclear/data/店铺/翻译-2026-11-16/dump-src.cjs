// 导出待翻译源文本 + digest（只读），供人工/AI 产出译文后由 wc-translate-register.cjs 灌入
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const TOKEN = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const GQL = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const OUT = __dirname;
const H = { 'X-Shopify-Access-Token': TOKEN, 'Content-Type': 'application/json' };

const gql = async (q, v) => {
  const r = await fetch(GQL, { method: 'POST', headers: H, body: JSON.stringify({ query: q, variables: v }) });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
};

const Q = `query($id: ID!){ translatableResource(resourceId:$id){ resourceId translatableContent{ key value digest locale } } }`;

const IDS = {
  products: ['gid://shopify/Product/15454999314665', 'gid://shopify/Product/15454998298857', 'gid://shopify/Product/15454997807337'],
  collection: ['gid://shopify/Collection/PLACEHOLDER_COLLECTION'],
  menu: [],
  page: [],
};

(async () => {
  // 集合 / 菜单 / 页面：先列 id
  const list = await gql(`{ collections(first:5){ nodes{ id handle title descriptionHtml } } menus(first:10){ nodes{ id handle title } } pages(first:10){ nodes{ id handle title body } } }`, {});
  IDS.collection = [list.collections.nodes[0].id];
  IDS.menu = list.menus.nodes.map(n => n.id);
  IDS.page = list.pages.nodes.map(n => n.id);
  fs.writeFileSync(path.join(OUT, 'src-index.json'), JSON.stringify({
    collections: list.collections.nodes.map(n => ({ id: n.id, handle: n.handle, title: n.title })),
    menus: list.menus.nodes.map(n => ({ id: n.id, handle: n.handle, title: n.title })),
    pages: list.pages.nodes.map(n => ({ id: n.id, handle: n.handle, title: n.title, bodyLen: (n.body || '').length })),
  }, null, 1), 'utf8');

  const store = { products: {}, collections: {}, menus: {}, pages: {} };
  const MAP = { products: 'products', collection: 'collections', menu: 'menus', page: 'pages' };
  for (const kind of ['products', 'collection', 'menu', 'page']) {
    const bag = kind === 'products' ? IDS.products : IDS[kind];
    for (const id of bag) {
      const d = await gql(Q, { id });
      const tc = d.translatableResource.translatableContent.filter(x => x.locale === 'en' || x.locale == null);
      store[MAP[kind]][id] = tc.map(x => ({ key: x.key, digest: x.digest, valueLen: (x.value || '').length }));
      fs.writeFileSync(path.join(OUT, 'src', kind + '__' + id.split('/').pop() + '.json'), JSON.stringify(tc, null, 1), 'utf8');
      console.log(kind, id.split('/').pop(), 'keys=' + tc.length, tc.map(x => x.key + '(' + (x.value || '').length + ')').join(' '));
    }
  }
  fs.writeFileSync(path.join(OUT, 'src-digests.json'), JSON.stringify(store, null, 1), 'utf8');
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
