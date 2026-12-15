// 只读：Glomyx 后台订单清单（Admin REST GET，不改任何东西）
const fs = require('fs');
const tok = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8'));
const SHOP = 'tz10ag-fj.myshopify.com';
const VER = '2025-10';
const FIELDS = 'id,name,order_number,created_at,processed_at,financial_status,fulfillment_status,total_price,currency,email,shipping_address';

(async () => {
  const out = [];
  let url = `https://${SHOP}/admin/api/${VER}/orders.json?status=any&limit=250&order=created_at+desc&fields=${FIELDS}`;
  let guard = 0;
  while (url && guard++ < 5) {
    const r = await fetch(url, { headers: { 'X-Shopify-Access-Token': tok.access_token } });
    if (!r.ok) { console.error('HTTP', r.status, (await r.text()).slice(0, 300)); process.exit(1); }
    const j = await r.json();
    out.push(...(j.orders || []));
    const link = r.headers.get('link') || '';
    const m = link.match(/<([^>]+)>;\s*rel="next"/);
    url = m ? m[1] : null;
  }
  const rows = out.map(o => ({
    name: o.name, no: o.order_number, created: o.created_at, paid: o.processed_at,
    fin: o.financial_status, ful: o.fulfillment_status,
    total: o.total_price, cur: o.currency, email: o.email,
    country: o.shipping_address && o.shipping_address.country_code,
    city: o.shipping_address && o.shipping_address.city,
  }));
  // CST
  const cst = (s) => s ? new Date(new Date(s).getTime() + 8 * 3600e3).toISOString().replace('T', ' ').slice(0, 19) : '';
  rows.forEach(r => { r.cst = cst(r.created); r.paidCst = cst(r.paid); });
  const unfulfilled = rows.filter(r => r.fin === 'paid' && (!r.ful || r.ful === 'unfulfilled'));
  console.log('total orders:', rows.length);
  console.log('paid&unfulfilled:', unfulfilled.length);
  console.log(JSON.stringify(rows, null, 1));
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
