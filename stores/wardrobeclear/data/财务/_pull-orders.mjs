#!/usr/bin/env node
// 财务 · 只读拉单脚本（Shopify Admin REST）
// 铁律：只发 GET，不带任何写操作、不加 --allow-mutations、不改店。
//
// 用法（在项目根目录跑；node 用完整路径）：
//   node stores/wardrobeclear/data/财务/_pull-orders.mjs --store=wc     --since=2026-10-15 --until=2026-12-02
//   node stores/wardrobeclear/data/财务/_pull-orders.mjs --store=glomyx --since=2026-10-15 --until=2026-12-02
// 输出：stores/<店>/data/财务/orders-<store>-<since>_<until>.json
//
// 字段：订单号/时间/币种/金额/付款状态/退款明细/取消原因，不拉邮箱电话地址（隐私）。

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../../..");
const API_VERSION = process.env.SHOPIFY_API_VERSION || "2025-10";

const STORES = {
  wc: {
    tokenFile: ".tools/secrets/store-token.json",
    domain: "xhj8pg-ir.myshopify.com",
    dataDir: "stores/wardrobeclear/data/财务",
  },
  glomyx: {
    tokenFile: ".tools/secrets/store-token-glomyx.json",
    domain: "tz10ag-fj.myshopify.com",
    dataDir: "stores/tz10ag-fj/data/财务",
  },
};

const argv = process.argv.slice(2);
const flags = {};
for (const arg of argv) {
  if (arg.startsWith("--")) {
    const [k, ...rest] = arg.slice(2).split("=");
    flags[k] = rest.length ? rest.join("=") : true;
  }
}
const storeKey = flags.store || "wc";
const cfg = STORES[storeKey];
if (!cfg) {
  console.error(`未知店铺 ${storeKey}，可选：${Object.keys(STORES).join(", ")}`);
  process.exit(2);
}
const SINCE = flags.since || "2026-10-15";
const UNTIL = flags.until || "2026-12-02";

const token = JSON.parse(readFileSync(join(ROOT, cfg.tokenFile), "utf8"));
if (!token.access_token) {
  console.error("令牌文件里没有 access_token");
  process.exit(2);
}

const FIELDS = [
  "id",
  "name",
  "order_number",
  "created_at",
  "processed_at",
  "cancelled_at",
  "cancel_reason",
  "currency",
  "total_price",
  "current_total_price",
  "subtotal_price",
  "total_discounts",
  "financial_status",
  "fulfillment_status",
  "payment_gateway",
  "refunds",
].join(",");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let lastCall = 0;

async function get(path, params = {}) {
  const url = new URL(`https://${cfg.domain}/admin/api/${API_VERSION}/${path}`);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
  }
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const wait = 250 - (Date.now() - lastCall);
    if (wait > 0) await sleep(wait);
    lastCall = Date.now();
    const res = await fetch(url, {
      method: "GET",
      headers: { "X-Shopify-Access-Token": token.access_token, "Content-Type": "application/json" },
    });
    if (res.status === 429) {
      const ra = Number(res.headers.get("retry-after") || 2);
      console.error(`  429 限流，等 ${ra}s`);
      await sleep(ra * 1000);
      continue;
    }
    if (!res.ok) {
      const body = (await res.text()).slice(0, 300);
      throw new Error(`${res.status} ${url.pathname}\n  ${body}`);
    }
    return { json: await res.json(), link: res.headers.get("link") || "" };
  }
  throw new Error("连续限流，放弃");
}

function nextPageInfo(link) {
  const m = /<([^>]+)>;\s*rel="next"/.exec(link);
  if (!m) return null;
  const u = new URL(m[1]);
  return u.searchParams.get("page_info");
}

const main = async () => {
  const shop = (await get("shop.json")).json.shop;
  console.log(`店铺 ${cfg.domain}　币种 ${shop.currency}　时区 ${shop.iana_timezone}　${shop.name}`);

  const orders = [];
  let pageInfo = null;
  let page = 0;
  do {
    const params = pageInfo
      ? { limit: 250, page_info: pageInfo }
      : {
          limit: 250,
          status: "any",
          created_at_min: `${SINCE}T00:00:00+08:00`,
          created_at_max: `${UNTIL}T23:59:59+08:00`,
          fields: FIELDS,
        };
    const { json, link } = await get("orders.json", params);
    orders.push(...json.orders);
    page += 1;
    console.log(`  第 ${page} 页 +${json.orders.length} 单（累计 ${orders.length}）`);
    pageInfo = nextPageInfo(link);
  } while (pageInfo);

  const slim = orders.map((o) => ({
    id: o.id,
    name: o.name,
    created_at: o.created_at,
    cancelled_at: o.cancelled_at,
    cancel_reason: o.cancel_reason,
    currency: o.currency,
    total_price: Number(o.total_price || 0),
    current_total_price: Number(o.current_total_price || 0),
    subtotal_price: Number(o.subtotal_price || 0),
    total_discounts: Number(o.total_discounts || 0),
    financial_status: o.financial_status,
    fulfillment_status: o.fulfillment_status,
    payment_gateway: o.payment_gateway,
    refunds: (o.refunds || []).map((r) => ({
      id: r.id,
      created_at: r.created_at,
      note: r.note || "",
      transactions: (r.transactions || []).map((t) => ({
        kind: t.kind,
        status: t.status,
        amount: Number(t.amount || 0),
        gateway: t.gateway,
        processed_at: t.processed_at,
      })),
      line_subtotal: (r.refund_line_items || []).reduce((s, li) => s + Number(li.subtotal || 0), 0),
      shipping: Number(r.refund_shipping_lines?.reduce?.((s, x) => s + Number(x.subtotal || 0), 0) || 0),
    })),
  }));

  mkdirSync(join(ROOT, cfg.dataDir), { recursive: true });
  const out = join(ROOT, cfg.dataDir, `orders-${storeKey}-${SINCE}_${UNTIL}.json`);
  writeFileSync(
    out,
    JSON.stringify({ store: storeKey, domain: cfg.domain, currency: shop.currency, iana_timezone: shop.iana_timezone, since: SINCE, until: UNTIL, pulled_at: new Date().toISOString(), count: slim.length, orders: slim }, null, 1),
    "utf8",
  );
  console.log(`\n共 ${slim.length} 单，写入 ${out}`);
};

main().catch((e) => {
  console.error(`✗ ${e.message}`);
  process.exit(1);
});
