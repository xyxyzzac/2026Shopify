const fs = require('fs');
const path = require('path');
const [,, baseFile, newFile] = process.argv;
const load = f => { const j = JSON.parse(fs.readFileSync(f, 'utf8')); const arr = j.messages || j.rows || j.mails || (Array.isArray(j) ? j : []); return { meta: { total: arr.length, fetchedAt: j.fetchedAt || j.time || j.pulledAt || '' }, arr }; };
const b = load(baseFile), n = load(newFile);
const bm = new Map(b.arr.map(m => [m.messageId, m]));
const nm = new Map(n.arr.map(m => [m.messageId, m]));
const added = n.arr.filter(m => !bm.has(m.messageId));
const removed = b.arr.filter(m => !nm.has(m.messageId));
console.log(JSON.stringify({ base: baseFile, baseCount: b.arr.length, baseFetchedAt: b.meta.fetchedAt, newer: newFile, newCount: n.arr.length, newFetchedAt: n.meta.fetchedAt, added: added.length, removed: removed.length }));
for (const m of added) {
  const t = (m.text || '').replace(/\s+/g, ' ').trim();
  console.log('---');
  console.log(JSON.stringify({ uid: m.uid, date: m.date, from: m.from, fromName: m.fromName, subject: m.subject, inReplyTo: m.inReplyTo, messageId: m.messageId, text: t.slice(0, 900) }));
}
if (removed.length) { console.log('REMOVED:'); for (const m of removed) console.log(JSON.stringify({ uid: m.uid, date: m.date, from: m.from, subject: m.subject })); }
