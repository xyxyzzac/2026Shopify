
const fs = require('fs');
const data = JSON.parse(fs.readFileSync('.tools/gm-mail-dump-2026-11-14.json', 'utf8'));
const which = process.argv[2];
const list = which === 'inbox' ? data.INBOX.out : data.Sent.out;
const uids = (process.argv[3] || '').split(',').filter(Boolean).map(Number);
const cap = Number(process.argv[4] || 1200);
const out = [];
for (const m of list.slice().sort((a,b)=>a.uid-b.uid)) {
  if (uids.length && !uids.includes(m.uid)) continue;
  out.push('===== ' + which.toUpperCase() + ' uid' + m.uid + ' | ' + m.date + ' | from=' + (m.fromName||'') + ' <' + m.from + '>');
  if (m.replyTo) out.push('replyTo=' + m.replyTo);
  if (which === 'sent') out.push('to=' + (m.to||[]).join(','));
  out.push('subject=' + m.subject);
  out.push('msgId=' + m.messageId + ' inReplyTo=' + (m.inReplyTo||''));
  if (m.xMailer) out.push('xMailer=' + m.xMailer);
  if (m.attachments && m.attachments.length) out.push('attachments=' + JSON.stringify(m.attachments));
  out.push('--- text (len=' + m.text.length + ') ---');
  out.push(m.text.slice(0, cap));
  out.push('');
}
fs.writeFileSync('.tools/gm-mail-bodies.txt', out.join('\n'));
console.log(out.join('\n'));
