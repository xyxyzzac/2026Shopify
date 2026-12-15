// 订单与发货汇报（每 4 小时）—— 只读
// 下单时间：按客户收货地址所在地时区显示，但不标时区缩写（董事长 2026-11-26 定）。
// 未发货的发货截止/剩余：按 +8 时区（Asia/Shanghai）计算（董事长 2026-11-26 定）。
// 用法: node tools/order-report.cjs [shop]
const fs = require('fs');

const SHOP = process.argv[2] || 'wardrobeclear';
const TOKEN_FILES = {
  wardrobeclear: '.tools/secrets/store-token.json',
  glomyx: '.tools/secrets/store-token-glomyx.json',
};
const DOMAINS = {
  wardrobeclear: 'xhj8pg-ir.myshopify.com',
  glomyx: 'tz10ag-fj.myshopify.com',
};

// 美国州 → 时区（多数州按主时区；跨时区的州取人口多数）
const US_TZ = {
  CT: 'America/New_York', DE: 'America/New_York', DC: 'America/New_York', FL: 'America/New_York',
  GA: 'America/New_York', IN: 'America/Indiana/Indianapolis', KY: 'America/New_York', ME: 'America/New_York',
  MD: 'America/New_York', MA: 'America/New_York', MI: 'America/Detroit', NH: 'America/New_York',
  NJ: 'America/New_York', NY: 'America/New_York', NC: 'America/New_York', OH: 'America/New_York',
  PA: 'America/New_York', RI: 'America/New_York', SC: 'America/New_York', VT: 'America/New_York',
  VA: 'America/New_York', WV: 'America/New_York', PR: 'America/Puerto_Rico', VI: 'America/Puerto_Rico',
  AL: 'America/Chicago', AR: 'America/Chicago', IL: 'America/Chicago', IA: 'America/Chicago',
  KS: 'America/Chicago', LA: 'America/Chicago', MN: 'America/Chicago', MS: 'America/Chicago',
  MO: 'America/Chicago', NE: 'America/Chicago', ND: 'America/Chicago', OK: 'America/Chicago',
  SD: 'America/Chicago', TN: 'America/Chicago', TX: 'America/Chicago', WI: 'America/Chicago',
  AZ: 'America/Phoenix', CO: 'America/Denver', ID: 'America/Denver', MT: 'America/Denver',
  NM: 'America/Denver', UT: 'America/Denver', WY: 'America/Denver',
  CA: 'America/Los_Angeles', NV: 'America/Los_Angeles', OR: 'America/Los_Angeles', WA: 'America/Los_Angeles',
  AK: 'America/Anchorage', HI: 'Pacific/Honolulu',
};
const CA_TZ = {
  ON: 'America/Toronto', QC: 'America/Toronto', BC: 'America/Vancouver', AB: 'America/Edmonton',
  MB: 'America/Winnipeg', SK: 'America/Regina', NS: 'America/Halifax', NB: 'America/Moncton',
  NL: 'America/St_Johns', PE: 'America/Halifax',
};
const COUNTRY_TZ = {
  US: 'America/New_York', CA: 'America/Toronto', GB: 'Europe/London', IE: 'Europe/Dublin',
  DE: 'Europe/Berlin', FR: 'Europe/Paris', IT: 'Europe/Rome', ES: 'Europe/Madrid', NL: 'Europe/Amsterdam',
  PL: 'Europe/Warsaw', SE: 'Europe/Stockholm', NO: 'Europe/Oslo', CH: 'Europe/Zurich', AT: 'Europe/Vienna',
  BE: 'Europe/Brussels', DK: 'Europe/Copenhagen', FI: 'Europe/Helsinki', PT: 'Europe/Lisbon',
  AU: 'Australia/Sydney', NZ: 'Pacific/Auckland', SG: 'Asia/Singapore', JP: 'Asia/Tokyo',
};

function tzFor(addr) {
  const cc = (addr && addr.countryCode) || 'US';
  const p = ((addr && addr.provinceCode) || '').toUpperCase();
  if (cc === 'US' && US_TZ[p]) return US_TZ[p];
  if (cc === 'CA' && CA_TZ[p]) return CA_TZ[p];
  return COUNTRY_TZ[cc] || 'UTC';
}

function fmt(ts, tz) {
  const d = new Date(ts);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(d);
  const g = (t) => parts.find((x) => x.type === t).value;
  return { text: `${g('month')}-${g('day')} ${g('hour') === '24' ? '00' : g('hour')}:${g('minute')}` };
}

function span(ms) {
  const days = Math.max(0, Math.ceil(Math.abs(ms) / 864e5));
  return ms < 0 ? `已超 ${days} 天` : `剩 ${days} 天`;
}

// 发货 SLA（董事长 2026-11-26 定）：客户下单后第二个工作日内必须发货。
// 工作日 = 周一至周五（暂不扣中美法定节假日）；截止取第二个工作日 23:59（+8 时区）。
function bizDue(createdUtc) {
  const OFF = 8 * 3600e3;
  const base = new Date(new Date(createdUtc).getTime() + OFF);
  let cur = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate()));
  let count = 0;
  while (count < 2) {
    cur = new Date(cur.getTime() + 864e5);
    const wd = cur.getUTCDay();
    if (wd !== 0 && wd !== 6) count += 1;
  }
  return new Date(cur.getTime() - OFF + 86399000).toISOString();
}

const FEMALE = new Set(['elizabeth', 'carrie', 'jessica', 'angel', 'nicole', 'dana', 'megan', 'emily', 'sarah',
  'jennifer', 'mary', 'linda', 'patricia', 'kimberly', 'ashley', 'amanda', 'melissa', 'stephanie', 'victoria',
  'anna', 'maria', 'laura', 'hannah', 'olivia', 'sophia', 'isabella', 'mia', 'chloe', 'ella', 'grace', 'nancy']);
const UNKNOWN = new Set(['unknown', '', '-', 'n/a']);

function gender(firstName) {
  const n = String(firstName || '').toLowerCase().trim();
  if (!n || UNKNOWN.has(n)) return '未知';
  if (FEMALE.has(n)) return '女';
  return '男';
}

const ITEM_NAMES = { '15454997283049': '4 pants' };

// 全量分页取单（CEO 2026-11-30 批）：旧版只取 first:50，第 51 单起被静默丢掉；
// 单量超过 50 后最老的几单会「消失」在两张表外（数据没丢）。现改为 pageInfo 游标循环拉全量。
async function fetchAllOrders(token) {
  const q = `query($after: String){ orders(first:50, after:$after, sortKey:CREATED_AT, reverse:true, query:"financial_status:paid OR financial_status:refunded"){ pageInfo{ hasNextPage endCursor } nodes{
    name createdAt cancelledAt totalPriceSet{shopMoney{amount}}
    displayFulfillmentStatus displayFinancialStatus
    shippingAddress{ firstName provinceCode countryCode }
    lineItems(first:3){ nodes{ quantity product{ id } title } }
    fulfillments{ status createdAt trackingInfo{ number } }
  } } }`;
  const nodes = [];
  const pageSizes = [];
  let after = null;
  for (let page = 1; ; page += 1) {
    const res = await fetch(`https://${DOMAINS[SHOP]}/admin/api/2025-01/graphql.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
      body: JSON.stringify({ query: q, variables: { after } }),
    });
    const j = await res.json();
    if (j.errors) { console.error(JSON.stringify(j.errors).slice(0, 400)); process.exit(1); }
    const conn = j.data.orders;
    nodes.push(...conn.nodes);
    pageSizes.push(conn.nodes.length);
    if (!conn.pageInfo.hasNextPage) break;
    after = conn.pageInfo.endCursor;
    if (page >= 200) throw new Error('分页超过 200 页，已中止');
  }
  return { nodes, pageSizes };
}

async function main() {
  const token = JSON.parse(fs.readFileSync(TOKEN_FILES[SHOP], 'utf8')).access_token;
  const { nodes: allOrders, pageSizes } = await fetchAllOrders(token);

  const now = Date.now();
  const shipped = [];
  const pending = [];
  let gmv = 0;
  for (const o of allOrders) {
    if (o.cancelledAt) continue; // 已取消（含盗刷）不进发货表
    gmv += Number(o.totalPriceSet.shopMoney.amount);
    const tz = tzFor(o.shippingAddress);
    const placed = fmt(o.createdAt, tz);
    const counts = new Map();
    for (const li of o.lineItems.nodes || []) {
      const pid = li.product ? li.product.id.split('/').pop() : '';
      const nm = ITEM_NAMES[pid] || li.title.slice(0, 18);
      counts.set(nm, (counts.get(nm) || 0) + li.quantity);
    }
    const items = [...counts.entries()].map(([nm, n]) => (n > 1 ? `${nm} x${n}` : nm)).join(' + ');
    const f = (o.fulfillments || [])[0];
    const row = {
      name: o.name,
      cust: (o.shippingAddress && o.shippingAddress.firstName) || '-',
      gender: gender(o.shippingAddress && o.shippingAddress.firstName),
      placed: placed.text,
      items,
    };
    if (f) {
      const ms = now - new Date(f.createdAt).getTime();
      row.tracking = ((f.trackingInfo || [])[0] || {}).number || '-';
      row.since = `${Math.floor(ms / 864e5)} 天 ${Math.floor((ms % 864e5) / 36e5)} 小时`;
      shipped.push(row);
    } else {
      const due = new Date(bizDue(o.createdAt)).getTime();
      row.due = fmt(new Date(due).toISOString(), 'Asia/Shanghai').text.slice(0, 5);
      row.left = span(due - now);
      pending.push(row);
    }
  }
  const line = (a) => a.join(' | ');
  console.log(`== ${SHOP} 订单与发货 ${new Date().toISOString()} ==`);
  console.log(`脚本取数窗口：全量（分页 ${pageSizes.length} 页，每页 ${pageSizes.join('/')} 单，共 ${allOrders.length} 单）`);
  console.log(`有效订单 ${shipped.length + pending.length}（不含已取消 ${allOrders.filter((o) => o.cancelledAt).length}），GMV $${gmv.toFixed(2)}，已发货 ${shipped.length}，待发 ${pending.length}`);
  console.log('\n[已发货] 单号 | 客户 | 性别 | 下单(客户当地) | 品名 | 派送单号 | 已发货');
  for (const r of shipped) console.log(line([r.name, r.cust, r.gender, r.placed, r.items, r.tracking, r.since]));
  console.log('\n[待发货] 单号 | 客户 | 性别 | 下单(客户当地) | 品名 | 截止(+8 时区) | 剩余');
  for (const r of pending) console.log(line([r.name, r.cust, r.gender, r.placed, r.items, r.due, r.left]));
  const overdue = pending.filter((r) => r.left.startsWith('已超'));
  console.log(`\n超 SLA（第二个工作日）: ${overdue.length ? overdue.map((r) => r.name).join(',') : '0 单'}`);
}

main().catch((e) => { console.error('ERR', e.message); process.exit(1); });



