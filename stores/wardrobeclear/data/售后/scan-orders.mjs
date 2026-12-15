#!/usr/bin/env node
// scan-orders.mjs — 只读：按时间窗拉 WardrobeClear 订单，按关键词/买家名过滤（售后核单用）
// 用法: node scan-orders.mjs <YYYY-MM-DD> <YYYY-MM-DD> [keyword]
// 关键词匹配商品标题、客户名、邮箱。只打印订单号/时间/金额/状态/商品行，不打印地址电话。
import { readFileSync } from "node:fs";

const TOKEN_FILES = [".tools/secrets/store-token.json"];
let store = null;
for (const f of TOKEN_FILES) {
  try {
    store = JSON.parse(readFileSync(f, "utf8"));
    break;
  } catch {}
}
if (!store?.access_token) {
  console.error("读不到 access_token");
  process.exit(1);
}
const DOMAIN = store.shop || "xhj8pg-ir.myshopify.com";
const API = "2025-10";
const [min, max] = [process.argv[2], process.argv[3]];
const kw = (process.argv[4] || "").toLowerCase();
if (!min || !max) {
  console.error("用法: node scan-orders.mjs <created_at_min> <created_at_max> [keyword]");
  process.exit(1);
}

const fields = "id,name,created_at,email,contact_email,customer,financial_status,fulfillment_status,total_price,currency,line_items,fulfillments,shipping_address,cancelled_at";
let url =
  `https://${DOMAIN}/admin/api/${API}/orders.json?limit=250&status=any` +
  `&created_at_min=${encodeURIComponent(min + "T00:00:00Z")}` +
  `&created_at_max=${encodeURIComponent(max + "T23:59:59Z")}` +
  `&fields=${fields}`;

let all = [];
let next = null;
for (let page = 0; page < 6; page++) {
  const u = next || url;
  const res = await fetch(u, { headers: { "X-Shopify-Access-Token": store.access_token } });
  if (!res.ok) {
    console.error(`HTTP ${res.status} ${await res.text()}`);
    process.exit(1);
  }
  const { orders } = await res.json();
  all.push(...orders);
  const link = res.headers.get("link") || "";
  const m = link.match(/<([^>]+)>;\s*rel="next"/);
  if (!m) break;
  next = m[1];
}

const hit = all.filter((o) => {
  if (!kw) return true;
  const hay = [
    ...(o.line_items || []).map((li) => `${li.title} ${li.variant_title || ""}`),
    o.customer?.first_name || "",
    o.customer?.last_name || "",
    o.email || "",
    o.contact_email || "",
  ]
    .join(" ")
    .toLowerCase();
  return hay.includes(kw);
});

console.log(`窗口 ${min}~${max} 共 ${all.length} 单，命中 "${kw}" 的 ${hit.length} 单`);
for (const o of hit) {
  const c = o.customer || {};
  console.log("----");
  console.log(`${o.name} | 下单(UTC) ${o.created_at} | ${o.financial_status}/${o.fulfillment_status || "未发货"} | ${o.currency} ${o.total_price}${o.cancelled_at ? " | 已取消 " + o.cancelled_at : ""}`);
  console.log(`客户: ${(c.first_name || "") + " " + (c.last_name || "")} | ${o.email || o.contact_email || "(无邮箱)"}`);
  for (const li of o.line_items || []) console.log(`  商品: ${li.title} | ${li.variant_title || "-"} | x${li.quantity} | ${li.price}`);
  for (const f of o.fulfillments || []) {
    console.log(`  发货: ${f.status} ${f.tracking_company || ""} ${f.tracking_number || "(无单号)"} | ${f.created_at}`);
    for (const e of f.events || []) console.log(`    事件: ${e.status} ${e.created_at || ""} ${e.message || ""}`.trim());
  }
}
