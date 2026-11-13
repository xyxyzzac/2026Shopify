// 只读跨店复核：拉 support@glomyx.com INBOX（不标记/不删/不发），输出到 wardrobeclear 售后证据目录
const fs = require('fs'); const path = require('path');
const { ImapFlow } = require('imapflow'); const { simpleParser } = require('mailparser');
const creds = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '.tools', 'secrets', 'mail-credentials.json'), 'utf8'));
const user = 'support@glomyx.com';
(async () => {
  const c = new ImapFlow({ host: creds.host, port: creds.port, secure: true, auth: { user, pass: creds.accounts[user] }, logger: false, tls: { rejectUnauthorized: false } });
  await c.connect();
  const l = await c.getMailboxLock('INBOX');
  const total = c.mailbox.exists; const rows = [];
  for await (const msg of c.fetch('1:*', { source: true })) {
    const m = await simpleParser(msg.source);
    rows.push({ uid: msg.uid, date: m.date ? new Date(m.date).toISOString() : '', from: m.from?.value?.[0]?.address || '', fromName: m.from?.value?.[0]?.name || '', subject: m.subject || '', text: (m.text||'').replace(/\r/g,'').trim().slice(0, 900) });
  }
  l.release(); await c.logout();
  const f = path.join(__dirname, '..', 'stores', 'wardrobeclear', 'data', '售后', 'inbox', '2026-11-14-glowmyx-crosscheck.json');
  fs.writeFileSync(f, JSON.stringify({ note: '只读跨店复核：support@glomyx.com INBOX，用于比对冷推话术家族；未做任何标记/删除/发送', mailbox: user, total, fetchedAt: new Date().toISOString(), rows }, null, 1));
  console.log(JSON.stringify({ total, count: rows.length, file: f }));
})();
