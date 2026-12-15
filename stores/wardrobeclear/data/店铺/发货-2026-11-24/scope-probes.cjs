// 只读：最小查询确认订单可读 + 逐项确认哪些发货字段被拒（为变更单写准确前置条件）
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

const probes = {
  minimal: `{ orders(first: 10, query: "name:#1003 OR name:#1004 OR name:#1005 OR name:#1006 OR name:#1007") { nodes { id name createdAt displayFinancialStatus displayFulfillmentStatus totalPriceSet { shopMoney { amount currencyCode } } lineItems(first: 20) { nodes { id name quantity sku } } } } }`,
  fulfillments_field: `{ orders(first: 10, query: "name:#1003") { nodes { name fulfillments(first: 5) { id status trackingInfo { number company } } } } }`,
  fulfillmentOrders_field: `{ orders(first: 10, query: "name:#1003") { nodes { name fulfillmentOrders(first: 5) { nodes { id status } } } } }`,
  mutation_shape_probe: `mutation { fulfillmentCreate(fulfillment: { lineItemsByFulfillmentOrder: [] }, notifyCustomer: false) { fulfillment { id } userErrors { field message } } }`,
};

(async () => {
  fs.mkdirSync(OUTDIR, { recursive: true });
  const out = { at: new Date().toISOString(), probes: {} };
  for (const [k, q] of Object.entries(probes)) {
    const r = await gql(q);
    out.probes[k] = r;
    const errs = Array.isArray(r.json?.errors) ? r.json.errors : [];
    console.log('==', k, 'http', r.status, errs.length ? 'ERR(' + errs.length + '): ' + errs.map((e) => e.message).join(' | ') : 'OK');
    if (!errs.length) console.log('    data:', JSON.stringify(r.json.data).slice(0, 900));
    else console.log('    errors:', JSON.stringify(r.json.errors).slice(0, 400));
  }
  fs.writeFileSync(`${OUTDIR}/scope-probes.json`, JSON.stringify(out, null, 1), 'utf8');
})();
