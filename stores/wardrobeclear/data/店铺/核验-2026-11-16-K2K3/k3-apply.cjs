// K3 执行脚本（默认 dry-run；只有 --apply 才写店铺）
// 目标：把两处 shipping 政策表面的 “worldwide” 改成「31 国明文清单 + 其他地区结账不可下单」
//   表面 1：ShopPolicy SHIPPING_POLICY  gid://shopify/ShopPolicy/48470786281（/policies/shipping-policy，3008 bytes）
//   表面 2：Page shipping-policy      gid://shopify/Page/167011746025（/pages/shipping-policy，3976 bytes）
// 依据：变更单 2026-11-16-K3-政策页配送国家改31国清单变更单.md（CEO 签 + 董事长批后才可 --apply）
// 用法：node k3-apply.cjs            # 只读，生成两个改后文件供人工比对
//       node k3-apply.cjs --apply    # 真写（两票到齐才跑）
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const tok = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8'));
const H = { 'X-Shopify-Access-Token': tok.access_token, 'Content-Type': 'application/json' };
const GQL = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const APPLY = process.argv.includes('--apply');
// CEO 2026-11-16 要求：回滚是保险，保险必须平时验过 → --dry-run-rollback 只读演练
const DRILL = process.argv.includes('--dry-run-rollback');

const SHOP_POLICY_ID = 'gid://shopify/ShopPolicy/48470786281';
const PAGE_ID = 'gid://shopify/Page/167011746025';

// 31 国（D10 实测 zone 国家，A→Z）
const COUNTRIES = [
  'Austria', 'Belgium', 'Bulgaria', 'Canada', 'Croatia', 'Cyprus', 'Czech Republic', 'Denmark',
  'Estonia', 'Finland', 'France', 'Germany', 'Greece', 'Hungary', 'Ireland', 'Italy', 'Latvia',
  'Lithuania', 'Luxembourg', 'Malta', 'Netherlands', 'Poland', 'Portugal', 'Romania', 'Singapore',
  'Slovakia', 'Slovenia', 'Spain', 'Sweden', 'United Kingdom', 'United States',
];

const OLD = {
  p1: '<p>WardrobeClear ships worldwide from our warehouse in China. Wherever you are, we aim to deliver your order with the same care — the exact list of destination countries available is shown at checkout.</p>',
  h2: '<h2 id="worldwide-shipping">1. Worldwide Shipping</h2>',
  p3: '<p>We ship worldwide. The exact list of available destination countries is shown at checkout.</p>',
};
const NEW = {
  p1: '<p>WardrobeClear currently ships to 31 countries from our warehouse in China. The full list is in section 1 below and is also shown at checkout.</p>',
  h2: '<h2 id="shipping-destinations">1. Shipping Destinations (31 countries)</h2>',
  p3: '<p>We currently deliver to these 31 countries: ' + COUNTRIES.join(', ') + '.</p>\n<p>Orders to any other destination cannot be completed at checkout — contact us and we will check whether a route is possible.</p>',
};

async function gql(query, variables) {
  const r = await fetch(GQL, { method: 'POST', headers: H, body: JSON.stringify({ query, variables: variables || {} }) });
  return { status: r.status, json: await r.json() };
}

function build(html, label) {
  let out = html;
  const hits = [];
  for (const k of ['p1', 'h2', 'p3']) {
    const n = out.split(OLD[k]).length - 1;
    hits.push({ key: k, count: n });
    if (n !== 1) throw new Error(label + ' 里 ' + k + ' 出现 ' + n + ' 次（必须恰好 1 次），中止');
    out = out.split(OLD[k]).join(NEW[k]);
  }
  if (/worldwide/i.test(out)) throw new Error(label + ' 改后仍含 worldwide，中止');
  if (out.split(OLD.p1).length - 1 !== 0) throw new Error(label + ' 改后旧段落还在，中止');
  return { out, hits };
}

// CEO 2026-11-16 加的硬护栏：除 §1「配送目的地」以外，其余必须与改动前逐字相同（含空行与标点）。
// 做法：以 §1 结束标记 `<h2 id="processing-time">` 切尾，要求 before/after 的尾部字节完全一致；
//       再逐项核对金额/时效等关键串的出现次数不变。任何一条不符就中止（不写店铺）。
const TAIL_MARK = '<h2 id="processing-time">';
const GUARD_TOKENS = ['$6.99', '$30.00', '€6.49', '€27.49', '£5.49', '£23.49', 'C$9.49', 'C$40.99',
  '10–17 business days', '3 business days', 'international air express', 'one shipping service: Express'];

function counts(s, t) { return s.split(t).length - 1; }

function verifyGuardrail(before, after, label) {
  const errs = [];
  if (counts(before, TAIL_MARK) !== 1) errs.push('改前 ' + label + ' 里「' + TAIL_MARK + '」出现 ' + counts(before, TAIL_MARK) + ' 次（应 1 次）');
  if (counts(after, TAIL_MARK) !== 1) errs.push('改后 ' + label + ' 里「' + TAIL_MARK + '」出现 ' + counts(after, TAIL_MARK) + ' 次（应 1 次）');
  if (!errs.length) {
    const tb = before.slice(before.indexOf(TAIL_MARK));
    const ta = after.slice(after.indexOf(TAIL_MARK));
    if (tb !== ta) {
      let k = 0; while (k < Math.min(tb.length, ta.length) && tb[k] === ta[k]) k++;
      errs.push('§1 之后正文不逐字相同：首个差异在尾部第 ' + k + ' 字节（改前「' + tb.slice(Math.max(0, k - 30), k + 30) + '」/ 改后「' + ta.slice(Math.max(0, k - 30), k + 30) + '」）');
    }
  }
  const tokenRows = GUARD_TOKENS.map(t => ({ token: t, before: counts(before, t), after: counts(after, t) }));
  for (const r of tokenRows) if (r.before !== r.after) errs.push('关键串「' + r.token + '」次数变了：' + r.before + ' → ' + r.after);
  return { label, ok: errs.length === 0, errs, tailBytesCompared: Math.min(before.length, after.length), tokenRows };
}

(async () => {
  if (DRILL && APPLY) { console.log('--dry-run-rollback 与 --apply 不能同时用，中止'); process.exit(2); }

  // 回滚演练：只在内存里「前进→回滚」，一个字节都不写店铺
  if (DRILL) {
    console.log('模式：DRY-RUN-ROLLBACK（只读，不写店铺）');
    const orig = JSON.parse(fs.readFileSync(path.join(OUT, 'k3-originals.json'), 'utf8'));
    const r = await gql(`query { shop { shopPolicies { type body } } page(id: "${PAGE_ID}") { body } }`);
    if (!r.json.data) throw new Error('读现状失败：' + JSON.stringify(r.json).slice(0, 400));
    const cp = r.json.data.shop.shopPolicies.find(x => x.type === 'SHIPPING_POLICY').body;
    const cg = r.json.data.page.body;
    const rb = s => { let o = s; for (const k of ['p1', 'h2', 'p3']) o = o.split(NEW[k]).join(OLD[k]); return o; };
    const wc = s => (s.match(/worldwide/gi) || []).length;
    const fPol = build(cp, 'drill-pol').out, fPage = build(cg, 'drill-page').out;
    const bPol = rb(fPol), bPage = rb(fPage);
    const firstDiff = (x, y) => { let k = 0; while (k < Math.min(x.length, y.length) && x[k] === y[k]) k++; return k; };
    const rows = [
      { name: '线上正文 == k3-originals.json（政策）', ok: cp === orig.policy, detail: cp.length + ' / ' + orig.policy.length + ' bytes' },
      { name: '线上正文 == k3-originals.json（页面）', ok: cg === orig.page, detail: cg.length + ' / ' + orig.page.length + ' bytes' },
      { name: '前进→回滚 == 原文逐字节（政策）', ok: bPol === orig.policy, detail: bPol === orig.policy ? bPol.length + ' bytes 相等' : '首个差异 @' + firstDiff(bPol, orig.policy) },
      { name: '前进→回滚 == 原文逐字节（页面）', ok: bPage === orig.page, detail: bPage === orig.page ? bPage.length + ' bytes 相等' : '首个差异 @' + firstDiff(bPage, orig.page) },
      { name: '回滚后 worldwide 次数恢复（政策）', ok: wc(bPol) === wc(orig.policy), detail: wc(bPol) + ' vs ' + wc(orig.policy) },
      { name: '回滚后 worldwide 次数恢复（页面）', ok: wc(bPage) === wc(orig.page), detail: wc(bPage) + ' vs ' + wc(orig.page) },
      { name: '回滚后锚点 id 恢复为 worldwide-shipping（两处）', ok: bPol.includes('id="worldwide-shipping"') && bPage.includes('id="worldwide-shipping"'), detail: 'p1/h2/p3 三段均已换回' },
    ];
    console.log('\n演练：原文 → 前进（build）→ 回滚（NEW→OLD 反替换）→ 与原文逐字节比\n');
    for (const c of rows) console.log('  ' + (c.ok ? '✅' : '❌') + ' ' + c.name + '：' + c.detail);
    const allPass = rows.every(c => c.ok);
    fs.writeFileSync(path.join(OUT, 'k3-rollback-drill.json'), JSON.stringify({
      at: new Date().toISOString(), mode: 'dry-run-rollback', wroteShop: false,
      policyOriginal: orig.policy.length, pageOriginal: orig.page.length,
      policyForward: fPol.length, pageForward: fPage.length,
      policyRolledBack: bPol.length, pageRolledBack: bPage.length,
      rows, allPass,
    }, null, 2), 'utf8');
    if (!allPass) { console.log('\n回滚演练未过（写店铺就是事故），停下报 CEO。'); process.exit(7); }
    console.log('\nROLLBACK DRILL PASS：' + bPol.length + ' / ' + bPage.length + ' bytes 拼回后与原文逐字节相等，未写店铺。');
    return;
  }

  console.log('模式：' + (APPLY ? 'APPLY（会写店铺）' : 'DRY-RUN（只读）'));

  // 1) 读现状
  const q = `query { shop { shopPolicies { type body } } page(id: "${PAGE_ID}") { id handle title body updatedAt } }`;
  const r = await gql(q);
  if (!r.json.data) throw new Error('读现状失败：' + JSON.stringify(r.json).slice(0, 400));
  const pol = r.json.data.shop.shopPolicies.find(x => x.type === 'SHIPPING_POLICY');
  const page = r.json.data.page;
  if (!pol || !page) throw new Error('政策或页面缺失');
  console.log('政策正文 ' + pol.body.length + ' bytes；页面正文 ' + page.body.length + ' bytes，页面 updatedAt=' + page.updatedAt);

  // 2) 现在仍含 worldwide 吗
  const polHas = /worldwide/i.test(pol.body), pageHas = /worldwide/i.test(page.body);
  console.log('改前含 worldwide：政策=' + polHas + '  页面=' + pageHas);

  // 3) 生成改后正文
  const a = build(pol.body, 'ShopPolicy SHIPPING_POLICY');
  const b = build(page.body, 'Page shipping-policy');
  fs.writeFileSync(path.join(OUT, 'k3-new-policy.html'), a.out, 'utf8');
  fs.writeFileSync(path.join(OUT, 'k3-new-page.html'), b.out, 'utf8');
  fs.writeFileSync(path.join(OUT, 'k3-originals.json'), JSON.stringify({ at: new Date().toISOString(), policy: pol.body, page: page.body }, null, 2), 'utf8');
  console.log('政策命中：' + a.hits.map(h => h.key + '=' + h.count).join(' ') + ' → ' + a.out.length + ' bytes');
  console.log('页面命中：' + b.hits.map(h => h.key + '=' + h.count).join(' ') + ' → ' + b.out.length + ' bytes');
  console.log('改后 worldwide 命中：政策=' + (/worldwide/i.test(a.out)) + ' 页面=' + (/worldwide/i.test(b.out)) + '（应均为 false）');

  // 3.1) CEO 硬护栏：除 §1「配送目的地」外，其余必须与改动前逐字相同
  const g1 = verifyGuardrail(pol.body, a.out, 'ShopPolicy SHIPPING_POLICY');
  const g2 = verifyGuardrail(page.body, b.out, 'Page shipping-policy');
  for (const g of [g1, g2]) {
    console.log('护栏 ' + g.label + '：' + (g.ok ? 'PASS' : 'FAIL') + '（尾部逐字比 ' + g.tailBytesCompared + ' 字节；关键串 ' + g.tokenRows.filter(r => r.before === r.after).length + '/' + g.tokenRows.length + ' 次数不变）');
    for (const e of g.errs) console.log('  ❌ ' + e);
  }
  fs.writeFileSync(path.join(OUT, 'k3-guardrail.json'), JSON.stringify({ at: new Date().toISOString(), dryRun: !APPLY, policy: g1, page: g2 }, null, 2), 'utf8');
  if (!g1.ok || !g2.ok) { console.log('\n硬护栏未过 → 中止，不写店铺。'); process.exit(5); }

  if (!APPLY) {
    console.log('\nDRY-RUN 通过。改后正文已写 k3-new-policy.html / k3-new-page.html，供人工逐字比对。');
    return;
  }

  // 4) 写：先政策、回读，再页面、回读
  const r1 = await gql(`mutation($in: ShopPolicyInput!) { shopPolicyUpdate(shopPolicy: $in) { shopPolicy { id type body } userErrors { field message code } } }`,
    { in: { type: 'SHIPPING_POLICY', body: a.out } });
  const e1 = r1.json.data && r1.json.data.shopPolicyUpdate && r1.json.data.shopPolicyUpdate.userErrors;
  if (!r1.json.data || (e1 && e1.length)) { console.log('政策写入失败：' + JSON.stringify(r1.json).slice(0, 500)); process.exit(3); }

  const r2 = await gql(`mutation($id: ID!, $page: PageUpdateInput!) { pageUpdate(id: $id, page: $page) { page { id body } userErrors { field message } } }`,
    { id: PAGE_ID, page: { body: b.out } });
  const e2 = r2.json.data && r2.json.data.pageUpdate && r2.json.data.pageUpdate.userErrors;
  if (!r2.json.data || (e2 && e2.length)) { console.log('页面写入失败：' + JSON.stringify(r2.json).slice(0, 500)); process.exit(3); }

  // 5) 回读
  const r3 = await gql(`query { shop { shopPolicies { type body } } page(id: "${PAGE_ID}") { body updatedAt } }`);
  const pol2 = r3.json.data.shop.shopPolicies.find(x => x.type === 'SHIPPING_POLICY');
  const page2 = r3.json.data.page;
  const checks = [
    { name: '政策正文 = 预期', ok: pol2.body === a.out },
    { name: '页面正文 = 预期', ok: page2.body === b.out },
    { name: '政策 worldwide = 0', ok: !/worldwide/i.test(pol2.body) },
    { name: '页面 worldwide = 0', ok: !/worldwide/i.test(page2.body) },
    { name: '政策含 31 国清单', ok: /Austria/.test(pol2.body) && /United States/.test(pol2.body) },
    { name: '页面含 31 国清单', ok: /Austria/.test(page2.body) && /United States/.test(page2.body) },
  ];
  const g3 = verifyGuardrail(pol.body, pol2.body, '回读·ShopPolicy SHIPPING_POLICY');
  const g4 = verifyGuardrail(page.body, page2.body, '回读·Page shipping-policy');
  checks.push({ name: '护栏：政策除 §1 外逐字相同', ok: g3.ok });
  checks.push({ name: '护栏：页面除 §1 外逐字相同', ok: g4.ok });
  if (!g3.ok || !g4.ok) {
    console.log('\n硬护栏未过 → 立即回滚到原文');
    for (const e of g3.errs.concat(g4.errs)) console.log('  ❌ ' + e);
    await gql(`mutation($in: ShopPolicyInput!) { shopPolicyUpdate(shopPolicy: $in) { userErrors { field message } } }`, { in: { type: 'SHIPPING_POLICY', body: pol.body } });
    await gql(`mutation($id: ID!, $page: PageUpdateInput!) { pageUpdate(id: $id, page: $page) { userErrors { field message } } }`, { id: PAGE_ID, page: { body: page.body } });
    fs.writeFileSync(path.join(OUT, 'k3-rollback-due-to-guardrail.json'), JSON.stringify({ at: new Date().toISOString(), g3, g4 }, null, 2), 'utf8');
    process.exit(6);
  }
  console.log('\n回读：');
  for (const c of checks) console.log('  ' + (c.ok ? '✅' : '❌') + ' ' + c.name);
  fs.writeFileSync(path.join(OUT, 'k3-apply-result.json'), JSON.stringify({
    at: new Date().toISOString(), shopPolicyId: SHOP_POLICY_ID, pageId: PAGE_ID,
    policyBytes: pol2.body.length, pageBytes: page2.body.length, checks, allPass: checks.every(c => c.ok),
  }, null, 2), 'utf8');
  if (!checks.every(c => c.ok)) { console.log('\n有回读未过，停下报 CEO。'); process.exit(4); }
  console.log('\n回读全过。');
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
