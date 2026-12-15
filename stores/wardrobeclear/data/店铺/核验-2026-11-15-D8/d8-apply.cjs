// D8 执行脚本（默认 dry-run，只有显式 --apply 才写）：
//   1) 从已发布主题 复制出未发布副本（主题只改未发布副本）
//   2) 在副本上把 PDP 免运门槛 5900 -> 3000、$59 -> $30
//   3) 把 12-26/3-6 天时效文案 5 处换成 10–17 business days after dispatch
//   4) 写盘前断言：每处替换命中次数必须精确，否则中止
// 用法：
//   node d8-apply.cjs --dry-run        只打印将要改的内容与命中次数（默认）
//   node d8-apply.cjs --apply --copy 190093623529 --name d8-shipping-fix-2026-11-15
// 前提：CEO 签 + 董事长批。副本必须是 unpublished，脚本拒绝任何 role=main 的主题。
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const SHOP = 'xhj8pg-ir.myshopify.com';
const API = '2024-10';
const tok = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8'));
const TOKEN = tok.access_token || tok.accessToken;

const args = process.argv.slice(2);
const APPLY = args.includes('--apply');
const getName = (f, dflt) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : dflt; };
const SRC_THEME = getName('--copy', '190093623529');
const NEW_NAME = getName('--name', 'd8-shipping-fix-2026-11-15');

const H = { 'X-Shopify-Access-Token': TOKEN, 'Content-Type': 'application/json' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function rest(method, p, body) {
  for (let a = 1; a <= 5; a++) {
    const r = await fetch(`https://${SHOP}/admin/api/${API}${p}`, {
      method, headers: H, body: body ? JSON.stringify(body) : undefined,
    });
    if (r.status === 429) { console.log('限流，等 20s'); await sleep(20000); continue; }
    const text = await r.text();
    let json = null; try { json = JSON.parse(text); } catch (e) { }
    return { status: r.status, json, text };
  }
  throw new Error('重试超限 ' + p);
}

// 时效文案：JSON 内是转义版（<\/strong>），liquid 内不转义
const OLD_JSON = '<p>Estimate delivery times:<strong> 12-26 days<\\/strong> (International),<strong> 3-6 days<\\/strong> (United States).<\\/p>';
const OLD_JSON_RAW = '<p>Estimate delivery times:<strong> 12-26 days</strong> (International),<strong> 3-6 days</strong> (United States).</p>';
const NEW_LIQ = '<p>Delivery: <strong>10–17 business days</strong> after dispatch (International and United States).</p>';
const NEW_JSON = NEW_LIQ.replace(/<\//g, '<\\/');

const BAR_OLD_THRESHOLD = '{% assign free_shipping_threshold = 5900 %}';
const BAR_NEW_THRESHOLD = '{% assign free_shipping_threshold = 3000 %}';
const BAR_OLD_MSG = 'Free shipping on orders over $59! Add {{ amount_remaining | money }} to qualify.';
const BAR_NEW_MSG = 'Free shipping on orders over $30! Add {{ amount_remaining | money }} to qualify.';

// key -> 期望替换次数 + 规则
const TARGETS = [
  { key: 'templates/product.json', rules: [
    { from: BAR_OLD_THRESHOLD, to: BAR_NEW_THRESHOLD, expect: 1, label: '进度条门槛 5900→3000' },
    { from: BAR_OLD_MSG, to: BAR_NEW_MSG, expect: 1, label: '进度条文案 $59→$30' },
    { from: OLD_JSON, to: NEW_JSON, expect: 1, label: 'PDP 时效文案' },
  ]},
  { key: 'templates/index.json', rules: [
    { from: OLD_JSON, to: NEW_JSON, expect: 2, label: '首页 featured-product 时效文案（2 处）' },
  ]},
  { key: 'sections/featured-product.liquid', rules: [
    { from: OLD_JSON_RAW, to: NEW_LIQ, expect: 1, label: 'section 默认值时效文案' },
  ]},
  { key: 'blocks/_delivery_return.liquid', rules: [
    { from: OLD_JSON_RAW, to: NEW_LIQ, expect: 1, label: 'block 默认值时效文案' },
  ]},
];

const count = (s, sub) => s.split(sub).length - 1;

(async () => {
  const themes = await rest('GET', '/themes.json');
  if (themes.status !== 200) throw new Error('themes HTTP ' + themes.status);
  const src = themes.json.themes.find(t => String(t.id) === String(SRC_THEME));
  if (!src) throw new Error('源主题不存在: ' + SRC_THEME);
  console.log(`源主题 ${src.id} role=${src.role} name=${src.name}`);
  console.log(APPLY ? '模式：APPLY（会写店铺）' : '模式：DRY-RUN（不写任何东西）');

  // 1) 先算清楚每个文件要改什么，再决定动不动
  const plan = [];
  for (const t of TARGETS) {
    const r = await rest('GET', `/themes/${SRC_THEME}/assets.json?asset[key]=${encodeURIComponent(t.key)}`);
    if (r.status !== 200 || !r.json?.asset?.value) {
      plan.push({ key: t.key, error: `读取失败 HTTP ${r.status}` });
      continue;
    }
    let body = r.json.asset.value;
    const steps = [];
    let ok = true;
    for (const rule of t.rules) {
      const n = count(body, rule.from);
      steps.push({ ...rule, found: n, pass: n === rule.expect });
      if (n !== rule.expect) ok = false;
    }
    plan.push({ key: t.key, ok, steps, before: body });
    for (const s of steps) console.log(`  ${t.key}: ${s.label} — 命中 ${s.found}（要求 ${s.expect}）${s.pass ? '' : ' ❌'}`);
  }
  const bad = plan.filter(p => p.error || !p.ok);
  if (bad.length) {
    console.log('\n中止：以下文件命中次数不符，未做任何写操作：', bad.map(b => b.key).join(', '));
    fs.writeFileSync(path.join(OUT, 'd8-plan-aborted.json'), JSON.stringify({ at: new Date().toISOString(), plan: plan.map(p => ({ key: p.key, ok: p.ok, error: p.error, steps: p.steps })) }, null, 2), 'utf8');
    process.exit(2);
  }
  fs.writeFileSync(path.join(OUT, 'd8-plan.json'), JSON.stringify({ at: new Date().toISOString(), src: SRC_THEME, plan: plan.map(p => ({ key: p.key, steps: p.steps.map(s => ({ label: s.label, found: s.found, expect: s.expect })) })) }, null, 2), 'utf8');

  if (!APPLY) {
    console.log('\nDRY-RUN 通过：4 个文件、6 处替换全部精确命中。加 --apply 才会写。');
    return;
  }

  // 2) 复制出未发布副本：REST POST /themes.json 的 src 在 2024-10 只收 URL
  //    （实测返回 {"errors":{"src":["190093623529 is not a valid URL"]}}），改用 GraphQL themeDuplicate(id,name)
  //    若给了 --theme，则复用已存在的副本（复制是异步的，首轮 PUT 会因 section 文件还没到位报 422）
  const EXISTING = getName('--theme', null);
  const GQL = `https://${SHOP}/admin/api/${API}/graphql.json`;
  let newTheme;
  if (EXISTING) {
    const tr = await rest('GET', '/themes.json');
    const found = (tr.json?.themes || []).find(t => String(t.id) === String(EXISTING));
    if (!found) throw new Error('--theme 不存在: ' + EXISTING);
    if (found.role === 'main') throw new Error('--theme 是 main，拒绝写入');
    newTheme = { id: String(found.id), name: found.name, role: found.role };
    console.log(`复用已有副本 id=${newTheme.id} name=${newTheme.name} role=${newTheme.role}`);
  } else {
  const dupQuery = `mutation($id: ID!, $name: String) {
    themeDuplicate(id: $id, name: $name) {
      newTheme { id name role }
      userErrors { field message }
    }
  }`;
  const dr = await fetch(GQL, {
    method: 'POST', headers: H,
    body: JSON.stringify({ query: dupQuery, variables: { id: `gid://shopify/OnlineStoreTheme/${SRC_THEME}`, name: NEW_NAME } }),
  });
  const dj = await dr.json();
  const dup = dj?.data?.themeDuplicate;
  if (!dup || (dup.userErrors && dup.userErrors.length)) throw new Error('复制主题失败: ' + JSON.stringify(dj).slice(0, 400));
  newTheme = { id: String(dup.newTheme.id).replace(/\D/g, ''), name: dup.newTheme.name, role: dup.newTheme.role };
  console.log(`已复制副本 id=${newTheme.id} name=${newTheme.name} role=${newTheme.role}`);
  }
  if (newTheme.role === 'main') throw new Error('副本 role=main，拒绝继续');

  // 2b) 等复制完成：4 个目标文件 + sections/main-product.liquid 都能读到才动手
  const waitKeys = [...TARGETS.map(t => t.key), 'sections/main-product.liquid'];
  for (let i = 1; i <= 40; i++) {
    let ready = 0;
    for (const k of waitKeys) {
      const rr = await rest('GET', `/themes/${newTheme.id}/assets.json?asset[key]=${encodeURIComponent(k)}`);
      if (rr.status === 200 && rr.json?.asset?.value) ready++;
    }
    if (ready === waitKeys.length) { console.log(`副本文件就绪（${ready}/${waitKeys.length}），第 ${i} 次探测`); break; }
    if (i === 40) throw new Error(`副本文件 ${i} 次探测仍未就绪（${ready}/${waitKeys.length}），停止`);
    console.log(`  副本还在复制：${ready}/${waitKeys.length}，等 15s`);
    await sleep(15000);
  }

  // 3) 备份 + 逐文件替换并 PUT
  const backupDir = path.join(OUT, `backup-theme-${newTheme.id}`);
  fs.mkdirSync(backupDir, { recursive: true });
  for (const p of plan) {
    fs.writeFileSync(path.join(backupDir, p.key.replace(/[\\/]/g, '__') + '.txt'), p.before, 'utf8');
    let after = p.before;
    for (const s of p.steps) after = after.split(s.from).join(s.to);
    const put = await rest('PUT', `/themes/${newTheme.id}/assets.json`, { asset: { key: p.key, value: after } });
    if (put.status !== 200) throw new Error(`PUT ${p.key} 失败 HTTP ${put.status}: ${put.text.slice(0, 200)}`);
    console.log(`  已写入副本 ${p.key}（${after.length} bytes）`);
    await sleep(300);
  }

  // 4) 回读校验（3 条）
  const checks = [];
  const rp = await rest('GET', `/themes/${newTheme.id}/assets.json?asset[key]=${encodeURIComponent('templates/product.json')}`);
  const pj = rp.json.asset.value;
  checks.push({ name: 'product.json 内 $59 命中 0', value: count(pj, '$59'), pass: count(pj, '$59') === 0 });
  checks.push({ name: 'product.json 内 5900 命中 0', value: count(pj, '5900'), pass: count(pj, '5900') === 0 });
  checks.push({ name: 'product.json 内 3000 命中 1', value: count(pj, '3000'), pass: count(pj, '3000') === 1 });
  const ri = await rest('GET', `/themes/${newTheme.id}/assets.json?asset[key]=${encodeURIComponent('templates/index.json')}`);
  const ij = ri.json.asset.value;
  const hb = await rest('GET', `/themes/${newTheme.id}/assets.json?asset[key]=${encodeURIComponent('sections/header-group.json')}`);
  checks.push({ name: 'index.json 内 3-6 days 命中 0', value: count(ij, '3-6 days'), pass: count(ij, '3-6 days') === 0 });
  checks.push({ name: 'header-group.json 公告条仍 orders over $30', value: count(hb.json.asset.value, 'orders over $30'), pass: count(hb.json.asset.value, 'orders over $30') === 1 });
  const rd = await rest('GET', `/themes/${newTheme.id}/assets.json?asset[key]=${encodeURIComponent('blocks/_delivery_return.liquid')}`);
  checks.push({ name: 'delivery 文案新句命中 1', value: count(rd.json.asset.value, '10–17 business days'), pass: count(rd.json.asset.value, '10–17 business days') === 1 });

  for (const c of checks) console.log(`  ${c.pass ? '✅' : '❌'} ${c.name}（实际 ${c.value}）`);
  const result = {
    at: new Date().toISOString(), newThemeId: newTheme.id, newThemeName: newTheme.name, newThemeRole: newTheme.role,
    previewUrl: `https://wardrobeclear.com/?preview_theme_id=${newTheme.id}`,
    previewProductUrl: 'https://wardrobeclear.com/products/corduroy-polo-collar-sweater-couple-autumn-and-winter-style-plus-velvet-thickened-simple-fashion-lamb-wool-coat-comfort-long-sleeve-clothes-vintage-streetwear-vacation-outfits?preview_theme_id=' + newTheme.id,
    backupDir: backupDir.replace(ROOT + path.sep, ''), checks,
  };
  fs.writeFileSync(path.join(OUT, 'd8-apply-result.json'), JSON.stringify(result, null, 2), 'utf8');
  console.log('\n预览：' + result.previewUrl);
  console.log('备份：' + result.backupDir);
  if (checks.some(c => !c.pass)) { console.log('\n有回读未过，停下等人看，不要发布。'); process.exit(3); }
  console.log('\n六条回读全过。等 CEO/董事长看预览后再单独批 publish。');
})();
