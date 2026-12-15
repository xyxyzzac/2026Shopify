// 只读：确认 token scope（是否带 write_fulfillments）+ 拉 5 单的 fulfillmentOrder 结构
const fs = require('fs');
const path = require('path');

const STORE = 'xhj8pg-ir.myshopify.com';
const API = '2025-07';
const TOKEN_FILE = '.tools/secrets/store-token.json';
const OUTDIR = 'stores/wardrobeclear/data/店铺/发货-2026-11-24';

const tok = JSON.parse(fs.readFileSync(TOKEN_FILE, 'utf8'));
const token = tok.access_token;

async function gql(query, variables) {
  const r = await fetch(`https://${STORE}/admin/api/${API}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query, variables }),
  });
  const text = await r.text();
  return { status: r.status, json: (() => { try { return JSON.parse(text); } catch { return { raw: text }; } })() };
}

(async () => {
  fs.mkdirSync(OUTDIR, { recursive: true });
  const out = { meta: { at: new Date().toISOString(), store: STORE, api: API, tokenBytes: fs.statSync(TOKEN_FILE).size, tokenPrefix: token.slice(0, 10), tokenLen: token.length }, tokenShape: { hasRefresh: !!tok.refresh_token, keys: Object.keys(tok) } };

  // 1) 实际授予的 scope
  const sc = await gql('{ currentAppInstallation { accessScopes { handle } } }');
  out.accessScopes = sc;
  const handles = (sc.json?.data?.currentAppInstallation?.accessScopes || []).map((x) => x.handle).sort();
  out.scopeHandles = handles;
  out.scopeCount = handles.length;
  out.has = {
    write_fulfillments: handles.includes('write_fulfillments'),
    read_fulfillments: handles.includes('read_fulfillments'),
    write_orders: handles.includes('write_orders'),
    read_orders: handles.includes('read_orders'),
    write_assigned_fulfillment_orders: handles.includes('write_assigned_fulfillment_orders'),
    write_merchant_managed_fulfillment_orders: handles.includes('write_merchant_managed_fulfillment_orders'),
  };

  // 2) 5 单 + fulfillmentOrder
  const q = `query($q: String!) {
    orders(first: 10, query: $q, sortKey: CREATED_AT) {
      nodes {
        id name createdAt displayFinancialStatus displayFulfillmentStatus
        totalPriceSet { shopMoney { amount currencyCode } }
        fulfilments: fulfillments(first: 5) { id status trackingInfo { number company url } }
        fulfillmentOrders(first: 5) {
          nodes {
            id status requestStatus
            deliveryMethod { methodType }
            assignedLocation { name }
            lineItems(first: 50) { nodes { id remainingQuantity totalQuantity lineItem { id name sku } } }
          }
        }
      }
    }
  }`;
  const ords = await gql(q, { q: 'name:#1003 OR name:#1004 OR name:#1005 OR name:#1006 OR name:#1007' });
  out.orders = ords;

  fs.writeFileSync(path.join(OUTDIR, 'read-orders.json'), JSON.stringify(out, null, 1), 'utf8');

  console.log('token bytes', out.meta.tokenBytes, 'len', out.meta.tokenLen, 'hasRefresh', out.tokenShape.hasRefresh);
  console.log('accessScopes http', sc.status, 'count', out.scopeCount);
  console.log('scopes:', handles.join(','));
  console.log('has write_fulfillments =', out.has.write_fulfillments, '| read_fulfillments =', out.has.read_fulfillments, '| write_orders =', out.has.write_orders);
  const list = ords.json?.data?.orders?.nodes || [];
  console.log('orders http', ords.status, 'count', list.length);
  for (const o of list) {
    const fos = (o.fulfillmentOrders?.nodes || []).map((f) => `${f.id.split('/').pop()}:${f.status}:items=${(f.lineItems?.nodes || []).length}`);
    console.log(o.name, o.displayFinancialStatus, o.displayFulfillmentStatus, o.totalPriceSet?.shopMoney?.amount, '| FO:', fos.join(' , ') || '(none)');
    for (const f of o.fulfillmentOrders?.nodes || []) {
      for (const li of f.lineItems?.nodes || []) console.log('    FO', f.id, 'LI', li.id, 'remaining', li.remainingQuantity, 'total', li.totalQuantity, '|', li.lineItem?.name);
    }
  }
  if (ords.json?.errors) console.log('ERRORS', JSON.stringify(ords.json.errors).slice(0, 600));
})();
