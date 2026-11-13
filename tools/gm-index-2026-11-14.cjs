
const fs = require('fs');
const data = JSON.parse(fs.readFileSync('.tools/gm-mail-dump-2026-11-14.json', 'utf8'));
const lines = [];
const inbox = data.INBOX.out.slice().sort((a,b)=>a.uid-b.uid);
const sent = data.Sent.out.slice().sort((a,b)=>a.uid-b.uid);
lines.push('INBOX total=' + data.INBOX.total);
for (const m of inbox) lines.push('uid' + m.uid + ' seq' + m.seq + ' | ' + m.date.slice(0,16) + ' | ' + (m.fromName||'') + ' <' + m.from + '> | flags=[' + (m.flags||[]).join(',') + '] | ' + m.subject);
lines.push('');
lines.push('Sent total=' + data.Sent.total);
for (const m of sent) lines.push('uid' + m.uid + ' seq' + m.seq + ' | ' + m.date.slice(0,16) + ' | to=' + (m.to||[]).join(',') + ' | flags=[' + (m.flags||[]).join(',') + '] | ' + m.subject);
fs.writeFileSync('.tools/gm-mail-index.txt', lines.join('\n'));
console.log(lines.join('\n'));
