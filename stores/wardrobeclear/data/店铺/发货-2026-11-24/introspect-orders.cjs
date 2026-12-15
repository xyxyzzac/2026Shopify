// 只读：introspection 拿到 fulfillmentCreate 的确切入参（含 notifyCustomer 位置），并紧凑导出 5 单
const fs = require('fs');
const STORE = 'xhj8pg-ir.myshopify.com';
const API = '2025-07';
const OUTDIR = 'stores/wardrobeclear/data/店铺/发货-2026-11-24';
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token.json', 'utf8')).access_token;

async function gql(query, variables) {
  const r = await fetch(`https://${STORE}/admin/api/${API}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query, variables }),
  });
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch { j = { raw: t }; }
  return { status: r.status, json: j };
}

function typeStr(t) {
  if (!t) return '?';
  if (t.kind === 'NON_NULL') return typeStr(t.ofType) + '!';
  if (t.kind === 'LIST') return '[' + typeStr(t.ofType) + ']';
  return t.name || '?';
}

const intro = `{
  mutation: __type(name: "Mutation") { fields { name args { name type { kind name ofType { kind name ofType { kind name ofType { kind name } } } } } } }
  fin: __type(name: "FulfillmentInput") { inputFields { name type { kind name ofType { kind name ofType { kind name } } } } }
  tinfo: __type(name: "FulfillmentTrackingInput") { inputFields { name type { kind name ofType { kind name } } } }
  foli: __type(name: "FulfillmentOrderLineItemInput") { inputFields { name type { kind name ofType { kind name } } } }
  lbyfo: __type(name: "LineItemsByFulfillmentOrder") { inputFields { name type { kind name ofType { kind name } } } }
}`;

const ordersQ = `{ orders(first: 10, query: "name:#1003 OR name:#1004 OR name:#1005 OR name:#1006 OR name:#1007") { nodes { id name createdAt displayFinancialStatus displayFulfillmentStatus totalPriceSet { shopMoney { amount currencyCode } } lineItems(first: 20) { nodes { id name quantity sku } } } } }`;

(async () => {
  fs.mkdirSync(OUTDIR, { recursive: true });
  const out = { at: new Date().toISOString() };

  const i = await gql(intro);
  out.introspection = i;
  const fields = i.json?.data?.mutation?.fields || [];
  const fc = fields.find((f) => f.name === 'fulfillmentCreate');
  out.fulfillmentCreateArgs = fc ? fc.args.map((a) => `${a.name}: ${typeStr(a.type)}`) : null;
  console.log('fulfillmentCreate args:', JSON.stringify(out.fulfillmentCreateArgs));
  const fcv2 = fields.find((f) => f.name === 'fulfillmentCreateV2');
  out.fulfillmentCreateV2Args = fcv2 ? fcv2.args.map((a) => `${a.name}: ${typeStr(a.type)}`) : 'missing';
  console.log('fulfillmentCreateV2:', JSON.stringify(out.fulfillmentCreateV2Args));
  const fcItems = i.json?.data?.fin?.inputFields || [];
  out.FulfillmentInput = fcItems.map((f) => `${f.name}: ${typeStr(f.type)}`);
  console.log('FulfillmentInput:', out.FulfillmentInput.join(' | '));
  const ti = i.json?.data?.tinfo?.inputFields || [];
  out.FulfillmentTrackingInput = ti.map((f) => `${f.name}: ${typeStr(f.type)}`);
  console.log('FulfillmentTrackingInput:', out.FulfillmentTrackingInput.join(' | '));
  const lb = i.json?.data?.lbyfo?.inputFields || [];
  out.LineItemsByFulfillmentOrder = lb.map((f) => `${f.name}: ${typeStr(f.type)}`);
  console.log('LineItemsByFulfillmentOrder:', out.LineItemsByFulfillmentOrder.join(' | '));
  const foli = i.json?.data?.foli?.inputFields || [];
  out.FulfillmentOrderLineItemInput = foli.map((f) => `${f.name}: ${typeStr(f.type)}`);
  console.log('FulfillmentOrderLineItemInput:', out.FulfillmentOrderLineItemInput.join(' | '));

  const o = await gql(ordersQ);
  out.orders = o;
  fs.writeFileSync(`${OUTDIR}/introspect-and-orders.json`, JSON.stringify(out, null, 1), 'utf8');
  const nodes = o.json?.data?.orders?.nodes || [];
  console.log('\norders:', nodes.length);
  for (const n of nodes) {
    console.log(`${n.name}\t${n.id}\t${n.createdAt}\t${n.displayFinancialStatus}/${n.displayFulfillmentStatus}\t$${n.totalPriceSet.shopMoney.amount}`);
    for (const li of n.lineItems.nodes) console.log(`    LI ${li.id} qty=${li.quantity} sku=${li.sku} | ${li.name.slice(0, 90)}`);
  }
})();
