// 列出两份快照按 messageId 的新增邮件（只读）—— 快照结构 {mailbox,total,fetchedAt,rows:[...]}
// 用法: node diff-new.cjs <base.json> <new.json>
const fs = require('fs');

const [basePath, newPath] = process.argv.slice(2);
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const base = read(basePath);
const cur = read(newPath);
const rowsOf = (j) => j.rows || j.messages || [];
const key = (m) => (m.messageId ? 'mid:' + m.messageId : 'uid:' + m.uid);

const baseKeys = new Set(rowsOf(base).map(key));
const curKeys = new Set(rowsOf(cur).map(key));

const added = rowsOf(cur).filter((m) => !baseKeys.has(key(m)));
const gone = rowsOf(base).filter((m) => !curKeys.has(key(m)));

console.log(JSON.stringify({
  base: basePath, baseTotal: base.total,
  cur: newPath, curTotal: cur.total,
  addedCount: added.length, goneCount: gone.length,
}, null, 1));

for (const m of added) {
  console.log('----');
  console.log('uid:     ' + m.uid);
  console.log('from:    ' + (m.from || '') + (m.fromName ? ' (' + m.fromName + ')' : ''));
  console.log('subject: ' + (m.subject || ''));
  console.log('date:    ' + (m.date || ''));
  console.log('msgId:   ' + (m.messageId || ''));
  console.log('inReply: ' + (m.inReplyTo || ''));
  console.log('dkim:    ' + (m.dkim || '') + ' | auth: ' + String(m.authResults || '').slice(0, 120));
  console.log('attach:  ' + ((m.attachments || []).length));
  console.log('links:   ' + ((m.htmlLinks || []).length));
  console.log('text:    ' + String(m.text || '').replace(/\s+/g, ' ').slice(0, 1200));
}
