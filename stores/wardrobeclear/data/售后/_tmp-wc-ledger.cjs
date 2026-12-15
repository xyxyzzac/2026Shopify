// 只读：WC 台账待上传统计（按 CSV 实测，不写任何文件）
const fs = require('fs');
const p = 'stores/wardrobeclear/data/售后/订单/订单台账.csv';
const raw = fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
const lines = raw.trim().split(/\r?\n/);
const head = lines[0].split(',');
const rows = lines.slice(1).map(l => {
  // 简单 CSV（无引号逗号字段）
  const c = l.split(',');
  return { order: c[0], initial: c[1], country: c[2], amount: c[3], placed: c[4], promise: c[5], status: c[6], name: c[7], city: c[8], shyt: c[9], syd: c[10], map: c[11] };
});
const now = new Date('2026-12-01T06:15:00+08:00');
const parse = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : null; };
const pending = rows.filter(r => /待上传/.test(r.status || ''));
const over24 = pending.filter(r => { const d = parse(r.placed); return d && (now - d) / 3600e3 > 24; });
const over48 = pending.filter(r => { const d = parse(r.placed); return d && (now - d) / 3600e3 > 48; });
console.log(JSON.stringify({
  fileBytes: fs.statSync(p).size, lines: lines.length, dataRows: rows.length, headerCols: head.length,
  pendingCount: pending.length, over24: over24.length, over48: over48.length,
  pendingOrders: pending.map(r => r.order.replace('wardrobeclear', '')),
  over24Detail: over24.map(r => ({ o: r.order.replace('wardrobeclear', ''), placed: r.placed, h: ((now - parse(r.placed)) / 3600e3).toFixed(1), promise: r.promise })),
  promiseBuckets: pending.reduce((a, r) => { a[r.promise] = (a[r.promise] || 0) + 1; return a; }, {}),
  shipped: rows.filter(r => !/待上传|refunded|不发货/.test(r.status || '')).length,
  refunded: rows.filter(r => /refund/i.test(r.status || '') || /不发货/.test(r.status || '')).map(r => r.order.replace('wardrobeclear', '')),
  missingPromise: rows.filter(r => !r.promise).length,
  missingSyd: rows.filter(r => !r.syd && !/待上传/.test(r.status || '')).length,
  allOrders: rows.map(r => r.order.replace('wardrobeclear', '')),
}, null, 1));
