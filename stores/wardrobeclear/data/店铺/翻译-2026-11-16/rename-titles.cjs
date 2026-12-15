// 把后台中文源标题改成英文（菜单 3 个 + 集合 1 个）。默认 dry-run，--apply 才写。
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const TOKEN = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const GQL = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const H = { 'X-Shopify-Access-Token': TOKEN, 'Content-Type': 'application/json' };
const APPLY = process.argv.includes('--apply');
const gql = async (q, v) => {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(GQL, { method: 'POST', headers: H, body: JSON.stringify({ query: q, variables: v }) });
    const j = await r.json();
    if (j.errors) { if (/throttl/i.test(JSON.stringify(j.errors)) && i < 4) { await new Promise(s => setTimeout(s, 3000 * (i + 1))); continue; } throw new Error(JSON.stringify(j.errors)); }
    return j.data;
  }
  throw new Error('retry');
};

const TARGET_MENUS = [
  { handle: 'main-menu', newTitle: 'Main menu', items: 2 },
  { handle: 'footer', newTitle: 'Footer menu', items: 5 },
  { handle: 'customer-account-main-menu', newTitle: 'Customer account', items: 2 },
];
const TARGET_COLLECTION = { handle: 'frontpage', newTitle: 'Home' };

const fail = (m) => { console.error('ASSERT FAIL: ' + m); process.exit(2); };

(async () => {
  const m = await gql(`{ menus(first:10){ nodes{ id handle title items{ id title type resourceId tags url } } } }`, {});
  const c = await gql(`{ collections(first:20){ nodes{ id handle title } } }`, {});
  const menus = m.menus.nodes, cols = c.collections.nodes;

  const before = { menus: [], collection: null };
  for (const t of TARGET_MENUS) {
    const cur = menus.find(x => x.handle === t.handle);
    if (!cur) fail('菜单不存在: ' + t.handle);
    if (cur.items.length !== t.items) fail(`${cur.handle} item 数 ${cur.items.length} != 期望 ${t.items}`);
    for (const it of cur.items) if (!it.id || !it.type) fail(`${cur.handle} 有条目缺 id/type`);
    before.menus.push({ id: cur.id, handle: cur.handle, title: cur.title, newTitle: t.newTitle, itemIds: cur.items.map(i => i.id), items: cur.items });
    console.log(`menu ${cur.handle}  "${cur.title}" → "${t.newTitle}"  items=${cur.items.length}`);
  }
  const cc = cols.find(x => x.handle === TARGET_COLLECTION.handle);
  if (!cc) fail('集合不存在: ' + TARGET_COLLECTION.handle);
  before.collection = { id: cc.id, handle: cc.handle, title: cc.title, newTitle: TARGET_COLLECTION.newTitle };
  console.log(`collection ${cc.handle}  "${cc.title}" → "${TARGET_COLLECTION.newTitle}"  handle 保持 ${cc.handle}`);

  fs.writeFileSync(path.join(__dirname, 'rename-originals.json'), JSON.stringify({ at: new Date().toISOString(), apply: APPLY, before }, null, 1), 'utf8');
  if (!APPLY) { console.log('DRY-RUN 通过，未写店。加 --apply 才执行。'); return; }

  for (const b of before.menus) {
    const d = await gql(`mutation($id: ID!, $t: String!, $h: String!, $i: [MenuItemUpdateInput!]!){
      menuUpdate(id:$id, title:$t, handle:$h, items:$i){ menu{ id handle title items{ id } } userErrors{ field message } } }`,
      { id: b.id, t: b.newTitle, h: b.handle, i: b.items.map(it => ({ id: it.id, title: it.title, type: it.type, resourceId: it.resourceId || null, tags: it.tags || [], url: it.url || null })) });
    const ue = d.menuUpdate.userErrors || [];
    if (ue.length) { console.error('menuUpdate 失败', b.handle, JSON.stringify(ue)); process.exit(1); }
    const after = d.menuUpdate.menu.items.map(i => i.id).sort().join(',');
    if (after !== b.itemIds.slice().sort().join(',')) { console.error('条目集合变了，立即回滚', b.handle); process.exit(3); }
    console.log(`OK ${b.handle} → ${d.menuUpdate.menu.title} items=${d.menuUpdate.menu.items.length}`);
  }
  const d2 = await gql(`mutation($in: CollectionInput!){ collectionUpdate(input:$in){ collection{ id handle title } userErrors{ field message } } }`,
    { in: { id: before.collection.id, title: before.collection.newTitle } });
  if ((d2.collectionUpdate.userErrors || []).length) { console.error('collectionUpdate 失败', JSON.stringify(d2.collectionUpdate.userErrors)); process.exit(1); }
  console.log(`OK collection ${d2.collectionUpdate.collection.handle} → ${d2.collectionUpdate.collection.title}`);

  // 回读
  const rb = await gql(`{ menus(first:10){ nodes{ id handle title items{ id } } } collections(first:20){ nodes{ id handle title } } }`, {});
  const checks = [];
  for (const t of TARGET_MENUS) {
    const cur = rb.menus.nodes.find(x => x.handle === t.handle);
    checks.push([`${t.handle} title`, cur && cur.title === t.newTitle], [`${t.handle} items`, cur && cur.items.length === t.items]);
  }
  const cc2 = rb.collections.nodes.find(x => x.handle === 'frontpage');
  checks.push(['frontpage title', cc2 && cc2.title === TARGET_COLLECTION.newTitle], ['frontpage handle', cc2 && cc2.handle === 'frontpage']);
  for (const [l, ok] of checks) console.log(`${ok ? 'OK  ' : 'FAIL'} ${l}`);
  fs.writeFileSync(path.join(__dirname, 'rename-result.json'), JSON.stringify({ at: new Date().toISOString(), checks: checks.map(([l, ok]) => ({ l, ok })) }, null, 1), 'utf8');
  if (!checks.every(([, ok]) => ok)) process.exit(4);
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
