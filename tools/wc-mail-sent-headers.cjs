// 只读：拉 Sent 邮件 + 指定 uid 的原始 header（不标已读/不删/不发）
const fs = require('fs');
const path = require('path');
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const creds = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '.tools', 'secrets', 'mail-credentials.json'), 'utf8'));
const user = 'support@wardrobeclear.com';
const pass = creds.accounts[user];
(async () => {
  const c = new ImapFlow({ host: creds.host, port: creds.port, secure: true, auth: { user, pass }, logger: false, tls: { rejectUnauthorized: false } });
  await c.connect();
  const out = { sent: [], raw9: '' };
  // Sent folder
  const lock = await c.getMailboxLock('Sent');
  const total = c.mailbox.exists;
  for await (const msg of c.fetch('1:*', { source: true })) {
    const m = await simpleParser(msg.source);
    out.sent.push({ uid: msg.uid, date: m.date ? new Date(m.date).toISOString() : '', to: m.to?.value?.[0]?.address || '', subject: m.subject || '', messageId: m.messageId || '', inReplyTo: m.inReplyTo || '', references: m.references || '', text: (m.text||'').slice(0, 1200) });
  }
  lock.release();
  // raw header for uid9
  const l2 = await c.getMailboxLock('INBOX');
  for await (const msg of c.fetch('9', { source: true }, { uid: true })) {
    out.raw9 = msg.source.toString('utf8').split('\r\n\r\n')[0];
  }
  l2.release();
  await c.logout();
  const f = path.join(__dirname, '..', 'stores', 'wardrobeclear', 'data', '售后', 'inbox', '2026-11-14-sent-and-headers.json');
  fs.writeFileSync(f, JSON.stringify(out, null, 1));
  console.log(JSON.stringify({ sentTotal: total, sentCount: out.sent.length, headerLen: out.raw9.length, file: f }));
})();
