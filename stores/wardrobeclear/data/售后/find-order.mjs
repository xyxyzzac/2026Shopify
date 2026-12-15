#!/usr/bin/env node
// find-order.cjs — 只读：按客户邮箱查 WardrobeClear 后台订单（Admin REST），用于售后核单
// 用法: node stores/wardrobeclear/data/售后/find-order.cjs <email> [status=any]
// 只读，绝不写店铺。输出订单号/时间/金额/发货状态/商品行（不打印地址与电话）。
import { readFileSync } from "node:fs";

const TOKEN_FILES = [
  ".tools/secrets/store-token.json",
  "C:\\Users\\zachary.liu\\Desktop\\6\\2026shopify\\.tools\\secrets\\store-token.json",
];
let store = null;
for (const f of TOKEN_FILES) {
  try {
    store = JSON.parse(readFileSync(f, "utf8"));
    break;
  } catch {}
}
if (!store?.access_token) {
  console.error("读不到 access_token（.tools/secrets/store-token.json）");
  process.exit(1);
}
const DOMAIN = store.shop || "xhj8pg-ir.myshopify.com";
const API = "2025-10";
const email = process.argv[2];
const status = process.argv[3] || "any";
if (!email) {
  console.error("用法: node find-order.cjs <email> [status]");
  process.exit(1);
}

const url =
  `https://${DOMAIN}/admin/api/${API}/orders.json?limit=50&status=${encodeURIComponent(status)}` +
  `&email=${encodeURIComponent(email)}` +
  `&fields=id,name,created_at,email,financial_status,fulfillment_status,total_price,currency,line_items,fulfillments,shipping_address`;

const res = await fetch(url, { headers: { "X-Shopify-Access-Token": store.access_token } });
if (!res.ok) {
  console.error(`HTTP ${res.status} ${await res.text()}`);
  process.exit(1);
}
const { orders } = await res.json();
console.log(`匹配订单数: ${orders.length}（email=${email} status=${status}）`);
for (const o of orders) {
  const ship = o.shipping_address || {};
  console.log("----");
  console.log(`订单: ${o.name}  时间(UTC): ${o.created_at}`);
  console.log(`付款: ${o.financial_status} | 发货: ${o.fulfillment_status || "未发货"} | 金额: ${o.currency} ${o.total_price}`);
  console.log(`收货: ${ship.country_code || "?"} ${ship.province_code || ""} ${ship.zip || ""}`.trim());
  for (const li of o.line_items || []) {
    console.log(`  商品: ${li.title} | ${li.variant_title || "-"} | x${li.quantity} | ${li.price}`);
  }
  for (const f of o.fulfillments || []) {
    console.log(`  发货记录: ${f.status} ${f.tracking_company || ""} ${f.tracking_number || "(无单号)"} | 创建 ${f.created_at}`);
    for (const e of f.events || []) {
      console.log(`    事件: ${e.status} ${e.created_at || ""} ${e.message || ""}`.trim());
    }
  }
}
