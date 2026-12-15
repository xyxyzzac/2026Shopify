// K2 执行脚本（默认 dry-run；只有 --apply 才写店铺）
// 目标：把 market 「globalexpress」的地区从 237 个收到 31 个（只留真有配送 zone 的国家）
// 依据：变更单 2026-11-16-K2-Markets收紧至31国变更单.md（CEO 签 + 董事长批后才可 --apply）
// 用法：node k2-apply.cjs            # 只读：重算保留/删除清单并与快照比对
//       node k2-apply.cjs --apply    # 真写（两票到齐才跑）
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const tok = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8'));
const H = { 'X-Shopify-Access-Token': tok.access_token, 'Content-Type': 'application/json' };
const GQL = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const APPLY = process.argv.includes('--apply');
const sleep = ms => new Promise(r => setTimeout(r, ms));

const MARKET_ID = 'gid://shopify/Market/65458405609';
// D10 实测有配送 zone 的 31 国
const ZONE31 = 'AT BE BG CA CY CZ DE DK EE ES FI FR GB GR HR HU IE IT LT LU LV MT NL PL PT RO SE SG SI SK US'.split(' ');
const CHUNK = 50;

async function gql(query, variables) {
  for (let a = 1; a <= 5; a++) {
    const r = await fetch(GQL, { method: 'POST', headers: H, body: JSON.stringify({ query, variables: variables || {} }) });
    if (r.status === 429) { console.log('限流，等 20s'); await sleep(20000); continue; }
    return { status: r.status, json: await r.json() };
  }
  throw new Error('重试超限');
}

async function readRegions() {
  const out = []; let cursor = null, guard = 0, meta = null;
  do {
    const r = await gql(`query($id: ID!, $cursor: String) {
      market(id: $id) { id name handle primary type status
        regions(first: 250, after: $cursor) { pageInfo { hasNextPage endCursor } nodes { id ... on MarketRegionCountry { code name } } } } }`,
      { id: MARKET_ID, cursor });
    const m = r.json.data.market;
    meta = { id: m.id, name: m.name, handle: m.handle, primary: m.primary, type: m.type, status: m.status };
    for (const n of m.regions.nodes) out.push(n);
    cursor = m.regions.pageInfo.hasNextPage ? m.regions.pageInfo.endCursor : null;
    guard++;
  } while (cursor && guard < 10);
  return { meta, regions: out };
}

(async () => {
  console.log('模式：' + (APPLY ? 'APPLY（会写店铺）' : 'DRY-RUN（只读）'));
  const { meta, regions } = await readRegions();
  console.log('market：' + meta.name + '（' + meta.handle + '）status=' + meta.status + ' primary=' + meta.primary + ' type=' + meta.type);
  console.log('当前地区数=' + regions.length);

  const keep = regions.filter(r => ZONE31.includes(r.code));
  const drop = regions.filter(r => !ZONE31.includes(r.code));
  console.log('应保留=' + keep.length + '  应删除=' + drop.length);

  const errs = [];
  if (meta.status !== 'ACTIVE') errs.push('market 不是 ACTIVE：' + meta.status);
  if (regions.length !== 237) errs.push('地区数不是快照的 237：' + regions.length);
  for (const c of ZONE31) if (!regions.some(r => r.code === c)) errs.push('31 国里缺 ' + c);
  if (drop.some(r => !r.id)) errs.push('有删除项缺 region id');
  if (errs.length) {
    console.log('\n中止（未做任何写操作）：');
    for (const e of errs) console.log('  ❌ ' + e);
    process.exit(2);
  }
  console.log('前置检查全过：ACTIVE、237 个地区、31 国齐全、每个删除项都有 region id');
  console.log('保留：' + keep.map(r => r.code).sort().join(' '));
  console.log('删除前 5 个示例：' + drop.slice(0, 5).map(r => r.code + '(' + r.id.split('/').pop() + ')').join(' '));

  const plan = {
    at: new Date().toISOString(), marketId: MARKET_ID, marketName: meta.name,
    beforeCount: regions.length, keepCount: keep.length, dropCount: drop.length,
    keep: keep.map(r => ({ code: r.code, id: r.id })).sort((a, b) => a.code.localeCompare(b.code)),
    drop: drop.map(r => ({ code: r.code, id: r.id })).sort((a, b) => a.code.localeCompare(b.code)),
  };
  fs.writeFileSync(path.join(OUT, 'k2-delete-plan.json'), JSON.stringify(plan, null, 2), 'utf8');

  if (!APPLY) {
    console.log('\nDRY-RUN 通过。删除清单已写 k2-delete-plan.json（' + drop.length + ' 条）。加 --apply 才写。');
    return;
  }

  // 执行：分块删除
  const deleted = [];
  for (let i = 0; i < drop.length; i += CHUNK) {
    const ids = drop.slice(i, i + CHUNK).map(r => r.id);
    const r = await gql(`mutation($ids: [ID!]!) { marketRegionsDelete(ids: $ids) { deletedIds userErrors { field message code } } }`, { ids });
    const p = r.json.data && r.json.data.marketRegionsDelete;
    const ue = (p && p.userErrors) || [];
    if (!p || ue.length) { console.log('删除失败（第 ' + (i + 1) + '–' + (i + ids.length) + ' 块）：' + JSON.stringify(r.json).slice(0, 500)); process.exit(3); }
    deleted.push(...ids);
    console.log('  已删 ' + deleted.length + '/' + drop.length);
    await sleep(800);
  }

  // 回读
  const after = await readRegions();
  const afterCodes = after.regions.map(r => r.code).sort();
  const expectCodes = ZONE31.slice().sort();
  const checks = [
    { name: '回读地区数 = 31', ok: after.regions.length === 31, actual: after.regions.length },
    { name: '回读国家集合 = 31 国', ok: afterCodes.join(',') === expectCodes.join(','), actual: afterCodes.join(' ') },
    { name: 'market 仍 ACTIVE', ok: after.meta.status === 'ACTIVE', actual: after.meta.status },
    { name: '31 国一个没少', ok: ZONE31.every(c => afterCodes.includes(c)), actual: ZONE31.filter(c => !afterCodes.includes(c)).join(',') || '无缺失' },
  ];

  // 交叉：配送 zone 仍是 31 国
  const dz = await gql(`query { deliveryProfiles(first: 3) { nodes { id name zoneCountryCount } } }`);
  const prof = dz.json.data.deliveryProfiles.nodes[0];
  checks.push({ name: '配送方案 zoneCountryCount 仍 31', ok: prof && prof.zoneCountryCount === 31, actual: prof ? prof.zoneCountryCount : 'n/a' });

  console.log('\n回读：');
  for (const c of checks) console.log('  ' + (c.ok ? '✅' : '❌') + ' ' + c.name + '（实际 ' + c.actual + '）');
  fs.writeFileSync(path.join(OUT, 'k2-apply-result.json'), JSON.stringify({
    at: new Date().toISOString(), marketId: MARKET_ID, deletedCount: deleted.length,
    beforeCount: regions.length, afterCount: after.regions.length,
    afterCodes, checks, allPass: checks.every(c => c.ok),
    rollbackInput: plan.drop.map(r => ({ countryCode: r.code })),
  }, null, 2), 'utf8');
  if (!checks.every(c => c.ok)) { console.log('\n有回读未过，停下报 CEO，不要继续动。'); process.exit(4); }
  console.log('\n回读全过。Markets 已收到 31 国。回滚输入见 k2-apply-result.json 的 rollbackInput。');
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
