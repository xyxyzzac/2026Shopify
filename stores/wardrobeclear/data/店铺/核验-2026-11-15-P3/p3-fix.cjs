// P3 执行脚本（默认 dry-run，只有 --apply 才写）：
//   Oversized 5-pack T恤：后台两个选项名装反
//   pos1 (Size) 里是颜色值 → 应叫 Color；pos2 (Color) 里是尺码值 → 应叫 Size
//   只改名，值顺序/optionValue id 一律不动；变体数必须仍是 55；compareAtPrice 必须仍是 45.99
// 用法：
//   node p3-fix.cjs            只读快照 + 打印计划，不写
//   node p3-fix.cjs --apply    执行（三步，中间用临时名 Colour 避免重名冲突）
// 依据：变更单 2026-11-15-P3选项名互换修复变更单.md（CEO 准出 :159 / 董事长批 :160）
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const SHOP = 'xhj8pg-ir.myshopify.com';
const API = '2024-10';
const tok = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8'));
const H = { 'X-Shopify-Access-Token': tok.access_token, 'Content-Type': 'application/json' };
const GQL = `https://${SHOP}/admin/api/${API}/graphql.json`;
const APPLY = process.argv.includes('--apply');

const PRODUCT_ID = 'gid://shopify/Product/15454997807337'; // 5-packoversized-unisex-vintage-heavyweight-cotton-t-shirts-2196492748344
const POS1 = 'gid://shopify/ProductOption/17930544251113'; // 现 name=Size，值=11 个颜色组合
const POS2 = 'gid://shopify/ProductOption/17930544283881'; // 现 name=Color，值=5 个尺码
const TEMP = 'Colour'; // 三步交换的中间名，避免 "Option name already exists"
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function gql(query, variables) {
  for (let a = 1; a <= 5; a++) {
    const r = await fetch(GQL, { method: 'POST', headers: H, body: JSON.stringify({ query, variables: variables || {} }) });
    if (r.status === 429) { console.log('限流，等 20s'); await sleep(20000); continue; }
    const j = await r.json();
    return { status: r.status, json: j };
  }
  throw new Error('重试超限');
}

const SNAP = `query($id: ID!) {
  product(id: $id) {
    id title handle
    options { id name position optionValues { id name } }
    variantsCount { count }
    variants(first: 250) { nodes { id price compareAtPrice selectedOptions { name value } } }
  }
}`;

const MUT = `mutation($productId: ID!, $option: OptionUpdateInput!, $strategy: ProductOptionUpdateVariantStrategy) {
  productOptionUpdate(productId: $productId, option: $option, variantStrategy: $strategy) {
    product { id options { id name position optionValues { id name } } }
    userErrors { field message code }
  }
}`;

const cnt = (a, b) => a.join('\u0001') === b.join('\u0001');

async function snapshot() {
  const r = await gql(SNAP, { id: PRODUCT_ID });
  if (!r.json.data || !r.json.data.product) throw new Error('读商品失败: ' + JSON.stringify(r.json).slice(0, 400));
  return r.json.data.product;
}

function brief(p) {
  return {
    capturedAt: new Date().toISOString(),
    id: p.id, title: p.title, handle: p.handle,
    variantsCount: p.variantsCount.count,
    options: p.options.map(o => ({ id: o.id, name: o.name, position: o.position, valuesCount: o.optionValues.length, values: o.optionValues.map(v => ({ id: v.id, name: v.name })) })),
    compareAtPrices: [...new Set(p.variants.nodes.map(v => v.compareAtPrice))],
    prices: [...new Set(p.variants.nodes.map(v => v.price))],
    selectedOptionNames: [...new Set(p.variants.nodes.flatMap(v => v.selectedOptions.map(s => s.name)))],
  };
}

(async () => {
  console.log('模式：' + (APPLY ? 'APPLY（会写商品数据）' : 'DRY-RUN（只读）'));

  // 1) 改前快照 + 断言
  const before = await snapshot();
  fs.writeFileSync(path.join(OUT, 'p3-before.json'), JSON.stringify(brief(before), null, 2), 'utf8');
  const b = brief(before);
  console.log(`改前：variantsCount=${b.variantsCount}  compareAt=${b.compareAtPrices.join('/')}  price=${b.prices.join('/')}`);
  for (const o of b.options) console.log(`  option ${o.id} name=${o.name} position=${o.position} values=${o.valuesCount} 首值=${o.values[0].name}`);

  const errs = [];
  if (b.options.length !== 2) errs.push('选项数不是 2：' + b.options.length);
  if (!b.options[0] || b.options[0].name !== 'Size') errs.push('pos1 现名不是 Size：' + (b.options[0] && b.options[0].name));
  if (!b.options[1] || b.options[1].name !== 'Color') errs.push('pos2 现名不是 Color：' + (b.options[1] && b.options[1].name));
  if (b.options[0] && b.options[0].id !== POS1) errs.push('pos1 id 变了：' + b.options[0].id);
  if (b.options[1] && b.options[1].id !== POS2) errs.push('pos2 id 变了：' + b.options[1].id);
  if (b.variantsCount !== 55) errs.push('变体数不是 55：' + b.variantsCount);
  if (b.compareAtPrices.length !== 1 || b.compareAtPrices[0] !== '45.99') errs.push('compareAtPrice 不是全 45.99：' + b.compareAtPrices.join(','));
  if (errs.length) {
    console.log('\n中止：改前状态与变更单不符，未做任何写操作：');
    for (const e of errs) console.log('  ❌ ' + e);
    fs.writeFileSync(path.join(OUT, 'p3-aborted.json'), JSON.stringify({ at: new Date().toISOString(), errs, before: b }, null, 2), 'utf8');
    process.exit(2);
  }
  console.log('改前断言全过：2 个选项、pos1=Size(11 值)/pos2=Color(5 值)、55 变体、compareAt 全 45.99');

  const steps = [
    { option: { id: POS1, name: TEMP }, label: `1) pos1 Size → ${TEMP}（临时名，避开重名）` },
    { option: { id: POS2, name: 'Size' }, label: '2) pos2 Color → Size' },
    { option: { id: POS1, name: 'Color' }, label: '3) pos1 临时名 → Color' },
  ];
  console.log('\n计划（只改 name，值顺序与 optionValue id 不动）：');
  for (const s of steps) console.log('  ' + s.label);

  if (!APPLY) {
    console.log('\nDRY-RUN 通过：改前状态与变更单一致。加 --apply 才写。');
    return;
  }

  // 2) 执行三步
  const done = [];
  for (const s of steps) {
    const r = await gql(MUT, { productId: PRODUCT_ID, option: s.option, strategy: 'LEAVE_AS_IS' });
    const p = r.json.data && r.json.data.productOptionUpdate;
    const ue = p && p.userErrors || [];
    if (!p || ue.length) {
      console.log('\n❌ ' + s.label + ' 失败: ' + JSON.stringify(r.json).slice(0, 500));
      fs.writeFileSync(path.join(OUT, 'p3-failed.json'), JSON.stringify({ at: new Date().toISOString(), steps: done, failedStep: s.label, response: r.json, before: b }, null, 2), 'utf8');
      process.exit(3);
    }
    done.push(s.label);
    console.log('  ✅ ' + s.label + ' → ' + p.product.options.map(o => o.name).join(' / '));
    await sleep(500);
  }

  // 3) 回读
  const after = await snapshot();
  const a = brief(after);
  fs.writeFileSync(path.join(OUT, 'p3-after.json'), JSON.stringify(a, null, 2), 'utf8');

  const checks = [];
  checks.push({ name: 'pos1 name = Color', ok: a.options[0].name === 'Color', actual: a.options[0].name });
  checks.push({ name: 'pos2 name = Size', ok: a.options[1].name === 'Size', actual: a.options[1].name });
  checks.push({ name: 'pos1 11 个值（顺序与 id 未动）', ok: a.options[0].valuesCount === 11 && cnt(a.options[0].values.map(v => v.id), b.options[0].values.map(v => v.id)), actual: a.options[0].valuesCount });
  checks.push({ name: 'pos2 5 个值（顺序与 id 未动）', ok: a.options[1].valuesCount === 5 && cnt(a.options[1].values.map(v => v.id), b.options[1].values.map(v => v.id)), actual: a.options[1].valuesCount });
  checks.push({ name: '变体数仍 55', ok: a.variantsCount === 55, actual: a.variantsCount });
  checks.push({ name: 'compareAtPrice 仍全 45.99', ok: a.compareAtPrices.length === 1 && a.compareAtPrices[0] === '45.99', actual: a.compareAtPrices.join(',') });
  checks.push({ name: '价格未变', ok: cnt(a.prices, b.prices), actual: a.prices.join(',') });
  checks.push({ name: '变体 selectedOptions 名 = Color/Size', ok: cnt([...a.selectedOptionNames].sort(), ['Color', 'Size']), actual: a.selectedOptionNames.join(',') });

  console.log('\n回读：');
  for (const c of checks) console.log(`  ${c.ok ? '✅' : '❌'} ${c.name}（实际 ${c.actual}）`);
  const allOk = checks.every(c => c.ok);
  const result = {
    at: new Date().toISOString(), productId: PRODUCT_ID, productTitle: a.title,
    steps: done, before: b, after: a, checks, allPass: allOk,
    frontendUrl: 'https://wardrobeclear.com/products/' + (a.handle || ''),
  };
  fs.writeFileSync(path.join(OUT, 'p3-result.json'), JSON.stringify(result, null, 2), 'utf8');
  if (!allOk) { console.log('\n有回读未过，停下等 CEO 看，不要继续动任何东西。'); process.exit(4); }
  console.log('\n回读全过。P3 选项名已互换。');
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
