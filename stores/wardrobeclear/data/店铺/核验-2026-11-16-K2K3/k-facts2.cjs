// K2/K3 第二阶段只读：政策正文逐行编号 + K2 保留/删除清单 + 输入类型字段
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const tok = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8'));
const H = { 'X-Shopify-Access-Token': tok.access_token, 'Content-Type': 'application/json' };
const GQL = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const g = async (q, v) => {
  const r = await fetch(GQL, { method: 'POST', headers: H, body: JSON.stringify({ query: q, variables: v || {} }) });
  return { status: r.status, json: await r.json() };
};

// 31 个有配送 zone 的国家（D10 实测）
const ZONE31 = 'AT BE BG CA CY CZ DE DK EE ES FI FR GB GR HR HU IE IT LT LU LV MT NL PL PT RO SE SG SI SK US'.split(' ');

(async () => {
  // 1) 政策正文逐行编号：HTML 去标签按空行/块切行
  const p = await g(`query { shop { shopPolicies { type body } } }`);
  const sp = p.json.data.shop.shopPolicies.find(x => x.type === 'SHIPPING_POLICY');
  const html = sp.body;
  fs.writeFileSync(path.join(OUT, 'k3-shipping-policy-raw.html'), html, 'utf8');
  const lines = html
    .replace(/\r/g, '')
    .replace(/<\/(p|h1|h2|h3|h4|li|div|tr)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .split('\n')
    .map(s => s.replace(/\s+/g, ' ').trim())
    .filter(s => s.length > 0);
  fs.writeFileSync(path.join(OUT, 'k3-shipping-policy-lines.txt'), lines.map((s, i) => (i + 1) + '\t' + s).join('\n'), 'utf8');
  console.log('政策正文行数=' + lines.length + '  原始字节=' + Buffer.byteLength(html, 'utf8'));
  lines.forEach((s, i) => {
    if (/worldwide|world-wide|destination countr|ship to|countries/i.test(s)) console.log('  :' + (i + 1) + '  ' + s);
  });

  // 2) K2 保留/删除清单
  const raw = JSON.parse(fs.readFileSync(path.join(OUT, 'k2-markets-regions-raw.json'), 'utf8'));
  const keep = [], drop = [];
  for (const r of raw.regions) {
    const code = r.code || (r.id ? r.id.split('/').pop() : null);
    if (!r.id) { console.log('无 id 的地区，跳过: ' + JSON.stringify(r)); continue; }
    (ZONE31.includes(r.code) ? keep : drop).push({ id: r.id, code: r.code, name: r.name });
  }
  console.log('\nK2：保留=' + keep.length + '  删除=' + drop.length + '  合计=' + (keep.length + drop.length));
  const missing = ZONE31.filter(c => !keep.some(k => k.code === c));
  console.log('31 国里在 Markets 找不到的: ' + (missing.length ? missing.join(',') : '无'));
  console.log('保留国: ' + keep.map(k => k.code).join(' '));
  fs.writeFileSync(path.join(OUT, 'k2-plan.json'), JSON.stringify({
    at: new Date().toISOString(),
    marketId: raw.market.id, marketName: raw.market.name, marketHandle: raw.market.handle,
    totalRegions: raw.regions.length, keepCount: keep.length, dropCount: drop.length,
    keep, drop,
  }, null, 2), 'utf8');
  console.log('首个删除: ' + JSON.stringify(drop[0]));

  // 3) 输入类型字段
  for (const tn of ['ShopPolicyInput', 'ShopPolicyType', 'MarketUpdateInput', 'MarketRegionCreateInput']) {
    const r = await g(`query($n:String!){ __type(name:$n){ kind inputFields{ name type{ kind name ofType{kind name} } } enumValues{ name } } }`, { n: tn });
    const t = r.json.data.__type;
    if (!t) { console.log(tn + ': 不存在'); continue; }
    if (t.enumValues && t.enumValues.length) { console.log(tn + '(ENUM): ' + t.enumValues.map(e => e.name).join(', ')); continue; }
    console.log(tn + '(' + t.kind + '):');
    for (const f of t.inputFields || []) {
      const ty = f.type.name || (f.type.ofType && f.type.ofType.name) || f.type.kind;
      console.log('  ' + f.name + ': ' + ty);
    }
  }
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
