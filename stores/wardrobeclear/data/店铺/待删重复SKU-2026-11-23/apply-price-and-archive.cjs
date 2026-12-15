// 重复 SKU 改价 / 草稿 / 删除 —— 执行脚本（默认 dry-run，绝不默认写）
// 依据：stores\wardrobeclear\变更单\2026-11-23-重复SKU改价与删除变更单.md
// 用法：
//   node apply-price-and-archive.cjs                     # dry-run：只读三条 listing + 跑 5 条断言 + 打印计划
//   node apply-price-and-archive.cjs --apply --mode=price    # 改价 207 变体 → 19.99（需 CEO 复核 dry-run 后）
//   node apply-price-and-archive.cjs --apply --mode=draft    # 两条转草稿
//   node apply-price-and-archive.cjs --apply --mode=delete --confirm-delete   # 删除（需第二次批准）
// 退出码：0 成功 / 2 断言失败（一条都不写）/ 3 参数错误 / 4 token 401 / 5 GraphQL userErrors
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const STORE = 'xhj8pg-ir.myshopify.com';
const VERSION = '2025-07';
const TOKEN_FILE = '.tools/secrets/store-token.json';
const DIR = __dirname;

const TARGET_ID = '15454997283049';
const DUP_IDS = ['15455001116905', '15455000953065'];
const EXPECT_TARGET_PRICE = '25.60';
const NEW_PRICE = '19.99';
const EXPECT_VARIANTS = 207;
const EXPECT_DUP_VARIANTS = 180;
const EXPECT_DUP_PRICES = { 15455001116905: '19.99', 15455000953065: '23.98' };

const args = process.argv.slice(2);
const APPLY = args.includes('--apply');
const MODE = (args.find((a) => a.startsWith('--mode=')) || '--mode=dry').split('=')[1];
const CONFIRM_DELETE = args.includes('--confirm-delete');

const gid = (id) => `gid://shopify/Product/${id}`;

function log(...a) {
  console.log(...a);
}

async function gql(query, variables) {
  const token = JSON.parse(fs.readFileSync(TOKEN_FILE, 'utf8')).access_token;
  const r = await fetch(`https://${STORE}/admin/api/${VERSION}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query, variables }),
  });
  const text = await r.text();
  if (r.status === 401) {
    log('TOKEN_401', text.slice(0, 200));
    const e = new Error('TOKEN_401');
    e.code = 4;
    throw e;
  }
  if (r.status === 403 || r.status === 430) {
    log('HTTP_' + r.status, text.slice(0, 300));
    const e = new Error('HTTP_' + r.status);
    e.code = 4;
    throw e;
  }
  let j;
  try {
    j = JSON.parse(text);
  } catch (e) {
    log('NON_JSON', text.slice(0, 300));
    const er = new Error('NON_JSON');
    er.code = 5;
    throw er;
  }
  if (j.errors) {
    const e = new Error('GRAPHQL_ERRORS');
    e.code = 5;
    e.payload = j.errors;
    throw e;
  }
  return j.data;
}

const PRODUCT_FIELDS = `
  id
  handle
  title
  status
  variantsCount { count }
  priceRangeV2 { minVariantPrice { amount } maxVariantPrice { amount } }
`;

async function fetchState() {
  const d = await gql(
    `query($ids:[ID!]!){ nodes(ids:$ids){ ... on Product { ${PRODUCT_FIELDS} } } }`,
    { ids: [TARGET_ID, ...DUP_IDS].map(gid) }
  );
  const byId = {};
  for (const n of d.nodes || []) {
    if (n && n.id) byId[n.id.split('/').pop()] = n;
  }
  let targetVariants = [];
  if (byId[TARGET_ID]) {
    const v = await gql(
      `query($id:ID!){ product(id:$id){ variants(first:250){ nodes { id price } } } }`,
      { id: gid(TARGET_ID) }
    );
    targetVariants = (v.product && v.product.variants && v.product.variants.nodes) || [];
  }
  return { byId, targetVariants };
}

function titleSha(t) {
  return crypto.createHash('sha1').update(t || '', 'utf8').digest('hex');
}

(async () => {
  const snap = JSON.parse(fs.readFileSync(path.join(DIR, 'snapshot-15454997283049.json'), 'utf8'));
  const snapDupA = JSON.parse(fs.readFileSync(path.join(DIR, 'snapshot-15455001116905.json'), 'utf8'));
  const snapDupB = JSON.parse(fs.readFileSync(path.join(DIR, 'snapshot-15455000953065.json'), 'utf8'));
  const snapIds = new Set(snap.variants.map((v) => String(v.id)));

  log('=== mode=' + (APPLY ? 'APPLY:' + MODE : 'DRY-RUN') + ' ===');
  const st = await fetchState();
  const t = st.byId[TARGET_ID];
  const a = st.byId['15455001116905'];
  const b = st.byId['15455000953065'];
  const missing = [TARGET_ID, ...DUP_IDS].filter((id) => !st.byId[id]);
  if (missing.length) {
    log('ASSERT_FAIL 找不到商品：', missing.join(','));
    process.exit(2);
  }

  const checks = [];
  const ck = (name, ok, detail) => {
    checks.push({ name, ok, detail });
    log((ok ? '  PASS  ' : '  FAIL  ') + name + ' :: ' + detail);
  };

  ck('A1 handle 逐字相同（T）', t.handle === snap.handle, `${t.handle}`);
  ck(
    'A1 handle 逐字相同（A/B）',
    a.handle === snapDupA.handle && b.handle === snapDupB.handle,
    `${a.handle} | ${b.handle}`
  );
  ck(
    'A2 T 变体数 = 207',
    t.variantsCount.count === EXPECT_VARIANTS,
    `variantsCount=${t.variantsCount.count}`
  );
  const pmin = t.priceRangeV2.minVariantPrice.amount;
  const pmax = t.priceRangeV2.maxVariantPrice.amount;
  ck(
    'A2b T 价格未被人动过（仍是 25.60）',
    pmin === EXPECT_TARGET_PRICE && pmax === EXPECT_TARGET_PRICE,
    `min=${pmin} max=${pmax}（若已是 ${NEW_PRICE} 说明已改过，应中止）`
  );
  ck(
    'A3 A/B 变体数与价格未变',
    a.variantsCount.count === EXPECT_DUP_VARIANTS &&
      b.variantsCount.count === EXPECT_DUP_VARIANTS &&
      a.priceRangeV2.minVariantPrice.amount === EXPECT_DUP_PRICES[15455001116905] &&
      b.priceRangeV2.minVariantPrice.amount === EXPECT_DUP_PRICES[15455000953065],
    `A=${a.variantsCount.count}/${a.priceRangeV2.minVariantPrice.amount} B=${b.variantsCount.count}/${b.priceRangeV2.minVariantPrice.amount}`
  );
  const liveIds = new Set(st.targetVariants.map((v) => String(v.id.split('/').pop())));
  const idSetSame =
    liveIds.size === snapIds.size && [...snapIds].every((id) => liveIds.has(id));
  ck(
    'A4 T 变体 id 集合与快照完全相同',
    idSetSame,
    `live=${liveIds.size} snapshot=${snapIds.size} 差集=${[...liveIds].filter((x) => !snapIds.has(x)).slice(0, 5)}`
  );
  ck(
    'A5 两条待删标题哈希与快照一致',
    titleSha(a.title) === titleSha(snapDupA.title) && titleSha(b.title) === titleSha(snapDupB.title),
    `A=${titleSha(a.title).slice(0, 12)} B=${titleSha(b.title).slice(0, 12)}`
  );

  const passed = checks.every((c) => c.ok);
  if (!passed) {
    log('\n断言未全过 → 一条都不写，退出 2');
    process.exit(2);
  }

  if (!APPLY || MODE === 'dry') {
    log('\n=== DRY-RUN 计划（未写店）===');
    log(`改价：${st.targetVariants.length} 个变体 ${EXPECT_TARGET_PRICE} → ${NEW_PRICE}（productId ${TARGET_ID}）`);
    log(`草稿：${DUP_IDS.join(' , ')} → status=DRAFT`);
    log('删除：需 --mode=delete --confirm-delete，且仅在第 2 批回读通过 + 第二次批准后执行');
    log('\nDRY-RUN 通过过 5 条断言，未写店。加 --apply --mode=price 才执行。');
    return;
  }

  const out = { at: new Date().toISOString(), mode: MODE, checks, result: null };

  if (MODE === 'price') {
    const variants = st.targetVariants.map((v) => ({ id: v.id, price: NEW_PRICE }));
    const d = await gql(
      `mutation($productId:ID!,$variants:[ProductVariantsBulkInput!]!){
         productVariantsBulkUpdate(productId:$productId, variants:$variants){
           productVariants { id price }
           userErrors { field message }
         }
       }`,
      { productId: gid(TARGET_ID), variants }
    );
    const r = d.productVariantsBulkUpdate;
    if (r.userErrors && r.userErrors.length) {
      log('USER_ERRORS', JSON.stringify(r.userErrors.slice(0, 5)));
      out.result = { userErrors: r.userErrors };
      fs.writeFileSync(path.join(DIR, `apply-log-${Date.now()}.json`), JSON.stringify(out, null, 1));
      process.exit(5);
    }
    const updated = r.productVariants || [];
    const bad = updated.filter((v) => v.price !== NEW_PRICE);
    log(`updated=${updated.length} 非 ${NEW_PRICE} 的=${bad.length}`);
    // 回读
    const rb = await fetchState();
    const tt = rb.byId[TARGET_ID];
    log(
      `回读 priceRangeV2 min=${tt.priceRangeV2.minVariantPrice.amount} max=${tt.priceRangeV2.maxVariantPrice.amount} variantsCount=${tt.variantsCount.count}`
    );
    out.result = {
      updated: updated.length,
      bad: bad.length,
      readbackMin: tt.priceRangeV2.minVariantPrice.amount,
      readbackMax: tt.priceRangeV2.maxVariantPrice.amount,
      readbackVariants: tt.variantsCount.count,
    };
  }

  if (MODE === 'draft') {
    const res = [];
    for (const id of DUP_IDS) {
      let d;
      try {
        d = await gql(
          `mutation($product:ProductUpdateInput!){ productUpdate(product:$product){ product{ id status } userErrors{ field message } } }`,
          { product: { id: gid(id), status: 'DRAFT' } }
        );
      } catch (e) {
        // 旧版签名兜底
        d = await gql(
          `mutation($input:ProductInput!){ productUpdate(input:$input){ product{ id status } userErrors{ field message } } }`,
          { input: { id: gid(id), status: 'DRAFT' } }
        );
      }
      const r = d.productUpdate;
      res.push({ id, status: r.product && r.product.status, userErrors: r.userErrors });
      log(id, '→', r.product && r.product.status, JSON.stringify(r.userErrors || []));
    }
    out.result = res;
  }

  if (MODE === 'delete') {
    if (!CONFIRM_DELETE) {
      log('删除需显式 --confirm-delete，退出 3');
      process.exit(3);
    }
    const res = [];
    for (const id of DUP_IDS) {
      const d = await gql(
        `mutation($productId:ID!){ productDelete(productId:$productId){ deletedProductId userErrors{ field message } } }`,
        { productId: gid(id) }
      );
      const r = d.productDelete;
      res.push({ id, deletedProductId: r.deletedProductId, userErrors: r.userErrors });
      log(id, '→ deleted', r.deletedProductId, JSON.stringify(r.userErrors || []));
    }
    out.result = res;
  }

  const f = path.join(DIR, `apply-log-${Date.now()}.json`);
  fs.writeFileSync(f, JSON.stringify(out, null, 1));
  log('log:', path.basename(f));
})().catch((e) => {
  if (e.code === 4) {
    log('TOKEN_401：后台权限仍不通，脚本未做任何写操作。');
    process.exit(4);
  }
  if (e.code === 5) {
    log('GRAPHQL_ERRORS', JSON.stringify(e.payload || []).slice(0, 800));
    process.exit(5);
  }
  console.error('ERR', e && e.message);
  process.exit(1);
});
