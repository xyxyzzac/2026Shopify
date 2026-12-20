// 体检 2026-12-19 · 只读：看钱海交易回执里有没有 3DS / ECI / 风控字段（只打印字段名与白名单字段值，不打印卡号、姓名、地址）
// 用法：node probe-receipt-keys.mjs <店> <订单号1,订单号2,...>
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..', '..', '..');
const { storeQuery } = await import(pathToFileURL(path.join(root, 'tools', 'store-query.mjs')).href);

const [store, names] = process.argv.slice(2);
const SAFE = /(3d|eci|cavv|auth.?type|authentication|secure|risk|fraud|liability|threeds|status|result|code|method|brand|scheme|currency|gateway|kind)/i;
const BLOCK = /(card.?no|number|pan|bin|last|name|email|phone|address|ip|token|holder|firstname|lastname|zip|postcode|city)/i;

for (const n of names.split(',')) {
  const q = `query($q:String!){ orders(first:1, query:$q){ nodes{ name transactions(first:10){ kind status gateway receiptJson } } } }`;
  const d = await storeQuery(store, q, { q: `name:${n}` });
  const o = d.orders.nodes[0];
  if (!o) { console.log(n, 'not found'); continue; }
  for (const t of o.transactions) {
    let r = null;
    try { r = t.receiptJson ? JSON.parse(t.receiptJson) : null; } catch { r = '(non-JSON receipt)'; }
    const flat = {};
    const walk = (obj, p = '') => {
      if (obj && typeof obj === 'object') for (const [k, v] of Object.entries(obj)) walk(v, p ? `${p}.${k}` : k);
      else flat[p] = obj;
    };
    if (r && typeof r === 'object') walk(r);
    const keys = Object.keys(flat);
    const safeVals = Object.fromEntries(keys.filter((k) => SAFE.test(k) && !BLOCK.test(k)).map((k) => [k, String(flat[k]).slice(0, 40)]));
    console.log(JSON.stringify({ order: o.name, kind: t.kind, status: t.status, gateway: t.gateway, receiptKeys: keys, safeValues: safeVals }));
  }
}
