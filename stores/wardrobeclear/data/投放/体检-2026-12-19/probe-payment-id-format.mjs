// 体检 2026-12-19 · 只读：比较 Oceanpayment(Direct) 与 Apple Pay / Google Pay / Afterpay 回执里 payment_id 的格式（只输出长度与前 4 位模式，不输出完整 ID）
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..', '..', '..');
const { storeQuery } = await import(pathToFileURL(path.join(root, 'tools', 'store-query.mjs')).href);
const store = process.argv[2];
const q = `query($after:String){ orders(first:25, after:$after, query:"created_at:>=2026-11-01 status:any"){ pageInfo{hasNextPage endCursor} nodes{ name transactions(first:10){ kind status gateway receiptJson } } } }`;
const fmt = {};
let after = null;
do {
  const d = await storeQuery(store, q, { after });
  for (const o of d.orders.nodes) for (const t of o.transactions) {
    if (t.kind !== 'SALE' || t.status !== 'SUCCESS') continue;
    let id = '';
    try { id = String(JSON.parse(t.receiptJson || '{}').payment_id || ''); } catch {}
    const shape = id ? `len${id.length}:${id.slice(0, 4).replace(/[0-9]/g, '9')}${/^[0-9]+$/.test(id) ? ':digits' : ':alnum'}` : '(none)';
    const k = `${t.gateway} => ${shape}`;
    fmt[k] = (fmt[k] || 0) + 1;
  }
  after = d.orders.pageInfo.hasNextPage ? d.orders.pageInfo.endCursor : null;
} while (after);
console.log(JSON.stringify(fmt, null, 1));
