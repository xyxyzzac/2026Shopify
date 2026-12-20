// 体检 2026-12-19 · 只读拉单（不写店铺）
// 用法：node fetch-orders.mjs <wardrobeclear|tz10ag-fj> <起始日 YYYY-MM-DD> <输出 JSON 路径>
// 只取经营/风控/归因字段；不取姓名、邮箱、电话、地址（只取国家码）、卡号。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..', '..', '..');
const { storeQuery } = await import(pathToFileURL(path.join(root, 'tools', 'store-query.mjs')).href);

const [store, since, outFile] = process.argv.slice(2);
if (!store || !since || !outFile) {
  console.error('用法: node fetch-orders.mjs <店> <YYYY-MM-DD> <out.json>');
  process.exit(2);
}

const Q = `query Orders($q: String!, $after: String) {
  orders(first: 10, after: $after, query: $q, sortKey: CREATED_AT) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id name createdAt processedAt cancelledAt cancelReason test sourceName
      displayFinancialStatus displayFulfillmentStatus returnStatus
      paymentGatewayNames tags
      totalPriceSet { shopMoney { amount currencyCode } presentmentMoney { amount currencyCode } }
      subtotalPriceSet { shopMoney { amount currencyCode } }
      totalShippingPriceSet { shopMoney { amount currencyCode } }
      totalDiscountsSet { shopMoney { amount currencyCode } }
      totalTaxSet { shopMoney { amount currencyCode } }
      currentTotalPriceSet { shopMoney { amount currencyCode } }
      totalRefundedSet { shopMoney { amount currencyCode } }
      totalReceivedSet { shopMoney { amount currencyCode } }
      shippingAddress { countryCodeV2 }
      billingAddress { countryCodeV2 }
      disputes { id status initiatedAs }
      risk { recommendation assessments { riskLevel provider { title } facts { description sentiment } } }
      refunds(first: 5) { createdAt totalRefundedSet { shopMoney { amount currencyCode } } }
      transactions(first: 10) {
        kind status gateway formattedGateway createdAt test errorCode
        amountSet { shopMoney { amount currencyCode } }
        paymentDetails { __typename ... on CardPaymentDetails { company paymentMethodName wallet avsResultCode cvvResultCode } }
      }
      lineItems(first: 10) { nodes { title quantity sku variantTitle product { handle } originalUnitPriceSet { shopMoney { amount currencyCode } } } }
      customerJourneySummary {
        ready customerOrderIndex daysToConversion
        momentsCount { count }
        firstVisit { source sourceType sourceDescription referrerUrl landingPage occurredAt utmParameters { source medium campaign content term } }
        lastVisit { source sourceType sourceDescription referrerUrl landingPage occurredAt utmParameters { source medium campaign content term } }
      }
    }
  }
}`;

const all = [];
let after = null;
let page = 0;
do {
  const data = await storeQuery(store, Q, { q: `created_at:>=${since} status:any`, after });
  const c = data.orders;
  all.push(...c.nodes);
  after = c.pageInfo.hasNextPage ? c.pageInfo.endCursor : null;
  page++;
  process.stderr.write(`page ${page}: +${c.nodes.length} (total ${all.length})\n`);
  if (after) await new Promise((r) => setTimeout(r, 400));
} while (after);

const out = {
  store,
  since,
  fetchedAt: new Date().toISOString(),
  source: 'Shopify Admin GraphQL 2025-07 via tools/store-query.mjs (read-only)',
  count: all.length,
  orders: all,
};
fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
fs.writeFileSync(path.resolve(outFile), JSON.stringify(out, null, 2), 'utf8');
console.log(`${store}: ${all.length} orders since ${since} -> ${path.resolve(outFile)}`);
