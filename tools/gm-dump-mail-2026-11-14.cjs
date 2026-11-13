
// Glomyx 邮箱只读全量导出：INBOX + Sent，含 header 与全文，不改任何 flag
const fs = require('fs');
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');

const creds = JSON.parse(fs.readFileSync('.tools/secrets/mail-credentials.json', 'utf8'));
const user = 'support@glomyx.com';
const pass = creds.accounts[user];

async function dump(client, mailbox) {
  const box = await client.mailboxOpen(mailbox, { readOnly: true });
  const total = box.exists;
  const out = [];
  for await (const msg of client.fetch('1:*', { source: true, flags: true, uid: true }, { uid: false })) {
    const m = await simpleParser(msg.source);
    const fromV = m.from && m.from.value && m.from.value[0] ? m.from.value[0] : {};
    const toV = m.to ? [].concat(m.to.value || []).map(v => v.address) : [];
    const hdr = m.headers ? m.headers.get('x-mailer') || '' : '';
    out.push({
      uid: msg.uid,
      seq: msg.seq,
      date: m.date ? new Date(m.date).toISOString() : '',
      from: fromV.address || '',
      fromName: fromV.name || '',
      replyTo: m.replyTo && m.replyTo.value && m.replyTo.value[0] ? m.replyTo.value[0].address : '',
      to: toV,
      subject: m.subject || '',
      messageId: m.messageId || '',
      inReplyTo: m.inReplyTo || '',
      xMailer: String(hdr || ''),
      flags: msg.flags ? Array.from(msg.flags) : [],
      text: (m.text || '').replace(/\r/g, ''),
      htmlLen: (m.html || '').length,
      attachments: (m.attachments || []).map(a => ({ filename: a.filename, size: a.size, ctype: a.contentType })),
    });
  }
  return { mailbox, total, out };
}

(async () => {
  const client = new ImapFlow({ host: creds.host, port: creds.port, secure: true, auth: { user, pass }, logger: false, tls: { rejectUnauthorized: false } });
  await client.connect();
  const res = {};
  for (const mb of ['INBOX', 'Sent', '\\u5df2\\u53d1\\u9001', 'INBOX.Sent']) {
    try { res[mb] = await dump(client, mb); }
    catch (e) { res[mb] = { error: String(e && e.message || e) }; }
  }
  await client.logout();
  fs.writeFileSync('.tools/gm-mail-dump-2026-11-14.json', JSON.stringify(res, null, 1));
  for (const k of Object.keys(res)) {
    console.log(k, res[k].error ? 'ERR ' + res[k].error : 'total=' + res[k].total + ' dumped=' + res[k].out.length);
  }
})();
