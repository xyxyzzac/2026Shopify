// D22 执行脚本：集合排序 + 主题副本 + 副本两处补丁
// 用法：
//   node d22-apply.cjs archive            # 只读取，存原顺序
//   node d22-apply.cjs collection --allow-mutations   # 写集合
//   node d22-apply.cjs duplicate --allow-mutations    # 建副本
//   node d22-apply.cjs patch --theme=<id> --allow-mutations  # 改副本两个文件
//   node d22-apply.cjs readback --theme=<id>          # 回读
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const SHOP = 'xhj8pg-ir.myshopify.com';
const API = `https://${SHOP}/admin/api/2025-10`;
const OUT = __dirname;
const COLL = 'gid://shopify/Collection/514509963497';
const NEW_HANDLE = 'shecurve-faja-shapewear-bodysuit-for-women-1732131533229822183e1c4e5ae-4c5b-4a91-91d5-511dca77c855';
let NEWP = null; // 运行时按 handle 解析，避免手抄 id
async function resolveNewProduct() {
  const d = await gql(`query($q: String!) { products(first: 1, query: $q) { nodes { id handle status } } }`, { q: 'handle:' + NEW_HANDLE });
  const p = d.products.nodes[0];
  if (!p) throw new Error('new product not found by handle');
  NEWP = p.id;
  console.log('resolved_new=' + p.id + ' status=' + p.status);
  return p;
}
const SRC_THEME = '190232166633';

const argv = process.argv.slice(2);
const cmd = argv[0];
const arg = (k, d) => { const a = argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
const hasFlag = (k) => argv.includes('--' + k);
const APPROVAL = '董事长 2026-11-25 批「1甲 2不动 3批」；CEO 转派 m01833';

function mustWrite() {
  if (!hasFlag('allow-mutations')) { console.log('REFUSED: need --allow-mutations'); process.exit(9); }
}

async function gql(query, variables) {
  const r = await fetch(`${API}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': tok },
    body: JSON.stringify({ query, variables })
  });
  const j = await r.json();
  if (j.errors) throw new Error('GQL ' + JSON.stringify(j.errors).slice(0, 500));
  return j.data;
}

async function rest(p, opts = {}) {
  const r = await fetch(API + p, Object.assign({ headers: Object.assign({ 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, opts.headers || {}) }, opts));
  const txt = await r.text();
  let j = null; try { j = JSON.parse(txt); } catch (e) { j = { raw: txt.slice(0, 300) }; }
  return { status: r.status, j };
}

const ORDER_Q = `query($id: ID!) { collection(id: $id) { id handle sortOrder productsCount { count } products(first: 10) { nodes { id handle title } } } }`;

async function readOrder(tag) {
  const d = await gql(ORDER_Q, { id: COLL });
  const snap = { taken_at: new Date().toISOString(), tag, collection: d.collection };
  fs.writeFileSync(path.join(OUT, `collection-order-${tag}.json`), JSON.stringify(snap, null, 1), 'utf8');
  return snap;
}

(async () => {
  if (cmd === 'archive') {
    const s = await readOrder('before');
    console.log('count=' + s.collection.productsCount.count);
    s.collection.products.nodes.forEach((n, i) => console.log(`  ${i + 1}. ${n.handle} | ${n.id}`));
    console.log('saved collection-order-before.json');
    return;
  }

  if (cmd === 'collection') {
    mustWrite();
    console.log('APPROVAL: ' + APPROVAL);
    await resolveNewProduct();
    const before = await readOrder('before');
    console.log('before_count=' + before.collection.productsCount.count);

    const add = await gql(`mutation($id: ID!, $pids: [ID!]!) { collectionAddProducts(id: $id, productIds: $pids) { userErrors { field message } } }`, { id: COLL, pids: [NEWP] });
    console.log('add_errors=' + JSON.stringify(add.collectionAddProducts.userErrors));

    const re = await gql(`mutation($id: ID!, $moves: [MoveInput!]!) { collectionReorderProducts(id: $id, moves: $moves) { userErrors { field message } job { id } } }`, { id: COLL, moves: [{ id: NEWP, newPosition: '1' }] });
    console.log('reorder_errors=' + JSON.stringify(re.collectionReorderProducts.userErrors));
    console.log('reorder_job=' + (re.collectionReorderProducts.job ? re.collectionReorderProducts.job.id : 'null'));

    await new Promise((r) => setTimeout(r, 3000));
    const after = await readOrder('after');
    console.log('after_count=' + after.collection.productsCount.count);
    after.collection.products.nodes.slice(0, 5).forEach((n, i) => console.log(`  ${i + 1}. ${n.id} | ${n.handle}`));
    return;
  }

  if (cmd === 'duplicate') {
    mustWrite();
    console.log('APPROVAL: ' + APPROVAL);
    const m = await gql(`mutation($id: ID!, $name: String!) { themeDuplicate(id: $id, name: $name) { newTheme { id name role } userErrors { field message } } }`, { id: `gid://shopify/OnlineStoreTheme/${SRC_THEME}`, name: 'd22-pdp-media-fix-2026-11-25' });
    console.log('dup=' + JSON.stringify(m.themeDuplicate));
    return;
  }

  if (cmd === 'patch') {
    mustWrite();
    const themeId = arg('theme');
    if (!themeId) { console.log('need --theme=<id>'); process.exit(8); }
    if (themeId === SRC_THEME) { console.log('REFUSED: 不许改 MAIN'); process.exit(8); }
    console.log('APPROVAL: ' + APPROVAL);

    // --- 1) templates/product.json ---
    const pj = await rest(`/themes/${themeId}/assets.json?asset%5Bkey%5D=${encodeURIComponent('templates/product.json')}`);
    if (pj.status !== 200) { console.log('READ_PRODUCT_JSON_FAIL ' + pj.status); process.exit(4); }
    const rawVal = pj.j.asset.value;
    fs.writeFileSync(path.join(OUT, `theme-${themeId}-product.json.before`), rawVal, 'utf8');
    const tpl = JSON.parse(rawVal);
    const sec = tpl.sections['main-product'];
    if (!sec) { console.log('NO main-product section'); process.exit(4); }
    sec.blocks = sec.blocks || {};
    if (sec.blocks['main-product']) {
      console.log('block already exists, will overwrite settings only');
    }
    sec.blocks['main-product'] = {
      type: '_product-medias',
      settings: {
        desktop_media_layout: 'stacked',
        mobile_media_layout: 'thumbnails',
        image_ratio: 'adapt_image',
        image_size: true
      }
    };
    const newVal = JSON.stringify(tpl, null, 2);
    const put1 = await rest(`/themes/${themeId}/assets.json`, {
      method: 'PUT',
      body: JSON.stringify({ asset: { key: 'templates/product.json', value: newVal } })
    });
    console.log('put_product_json=' + put1.status);

    // --- 2) sections/main-product.liquid:18 ---
    const ml = await rest(`/themes/${themeId}/assets.json?asset%5Bkey%5D=${encodeURIComponent('sections/main-product.liquid')}`);
    if (ml.status !== 200) { console.log('READ_MAIN_PRODUCT_FAIL ' + ml.status); process.exit(4); }
    let lv = ml.j.asset.value;
    fs.writeFileSync(path.join(OUT, `theme-${themeId}-main-product.liquid.before`), lv, 'utf8');
    const from = '--pr-media-width: {{ section.settings.media_width }}%;';
    const to = '--pr-media-width: {{ section.settings.media_width | default: 50 }}%;';
    const hit = lv.split(from).length - 1;
    console.log('liquid_target_hits=' + hit);
    if (hit !== 1) { console.log('ABORT: expected exactly 1 hit'); process.exit(6); }
    lv = lv.replace(from, to);
    const put2 = await rest(`/themes/${themeId}/assets.json`, {
      method: 'PUT',
      body: JSON.stringify({ asset: { key: 'sections/main-product.liquid', value: lv } })
    });
    console.log('put_main_product=' + put2.status);
    return;
  }

  if (cmd === 'readback') {
    const themeId = arg('theme');
    await new Promise((r) => setTimeout(r, 2500)); // 主题资产 PUT 后立即 GET 会取到旧缓存
    const pj = await rest(`/themes/${themeId}/assets.json?asset%5Bkey%5D=${encodeURIComponent('templates/product.json')}`);
    const tpl = JSON.parse(pj.j.asset.value);
    const blk = tpl.sections['main-product'].blocks['main-product'];
    console.log('readback_block=' + JSON.stringify(blk));
    console.log('readback_in_order=' + JSON.stringify(tpl.sections['main-product'].block_order || null));
    const ml = await rest(`/themes/${themeId}/assets.json?asset%5Bkey%5D=${encodeURIComponent('sections/main-product.liquid')}`);
    const lines = ml.j.asset.value.split('\n');
    console.log('readback_liquid_18=' + lines[17]);

    const th = await gql(`query($id: ID!) { onlineStoreTheme(id: $id) { id name role updatedAt } }`, { id: `gid://shopify/OnlineStoreTheme/${themeId}` });
    console.log('theme=' + JSON.stringify(th.onlineStoreTheme));
    const main = await gql(`{ themes(first: 10) { nodes { id name role } } }`);
    main.themes.nodes.forEach((t) => console.log(`  theme ${t.id} ${t.role} ${t.name}`));
    return;
  }

  console.log('unknown cmd: ' + cmd);
  process.exit(2);
})().catch((e) => { console.log('ERR ' + e.message); process.exit(5); });
