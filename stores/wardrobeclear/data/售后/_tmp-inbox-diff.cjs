// 只读：比对两份 inbox 快照，输出新增/消失（按 messageId），并打印新增明细
const fs = require('fs');
const pairs = [
  ['WC', 'stores/wardrobeclear/data/售后/inbox/2026-12-01-0000.json', 'stores/wardrobeclear/data/售后/inbox/2026-12-01-0600.json'],
  ['GM', 'stores/tz10ag-fj/data/售后/inbox/2026-12-01-0000.json', 'stores/tz10ag-fj/data/售后/inbox/2026-12-01-0600.json'],
];
const out = {};
for (const [tag, prevP, nextP] of pairs) {
  const prev = JSON.parse(fs.readFileSync(prevP, 'utf8'));
  const next = JSON.parse(fs.readFileSync(nextP, 'utf8'));
  const key = (r) => r.messageId || ('uid:' + r.uid);
  const prevSet = new Set((prev.rows || []).map(key));
  const nextSet = new Set((next.rows || []).map(key));
  const added = (next.rows || []).filter(r => !prevSet.has(key(r)));
  const gone = (prev.rows || []).filter(r => !nextSet.has(key(r)));
  out[tag] = {
    mailbox: next.mailbox,
    prevFile: prevP,
    nextFile: nextP,
    prevTotal: prev.total, nextTotal: next.total,
    prevFetchedAt: prev.fetchedAt, nextFetchedAt: next.fetchedAt,
    added: added.length, gone: gone.length,
    addedRows: added.map(r => ({
      uid: r.uid, date: r.date, from: r.from, fromName: r.fromName,
      subject: r.subject, inReplyTo: r.inReplyTo, messageId: r.messageId,
      links: (r.htmlLinks || []).length, attachments: (r.attachments || []).length,
      textHead: (r.text || '').replace(/\s+/g, ' ').slice(0, 700),
    })),
    goneRows: gone.map(r => ({ uid: r.uid, from: r.from, subject: r.subject, date: r.date })),
  };
}
console.log(JSON.stringify(out, null, 1));
