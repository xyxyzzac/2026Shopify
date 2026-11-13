const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
(async () => {
  const user = process.env.MAIL_USER;
  const pass = process.env.MAIL_PASS;
  const limit = Number(process.env.LIMIT || 10);
  const client = new ImapFlow({ host: 'imap.share-email.com', port: 993, secure: true, auth: { user, pass }, logger: false, tls: { rejectUnauthorized: false } });
  await client.connect();
  const lock = await client.getMailboxLock('INBOX');
  const out = [];
  let total = 0;
  try {
    total = client.mailbox.exists;
    const start = Math.max(1, total - limit + 1);
    if (total > 0) {
      for await (const msg of client.fetch(start + ':*', { source: true })) {
        const m = await simpleParser(msg.source);
        const text = (m.text || '').replace(/\s+/g, ' ').slice(0, 900);
        out.push({
          date: m.date ? new Date(m.date).toISOString().slice(0, 16) : '',
          from: m.from && m.from.value && m.from.value[0] ? m.from.value[0].address : '',
          subject: m.subject || '',
          snippet: text,
        });
      }
    }
  } finally { lock.release(); await client.logout(); }
  out.sort((a, b) => (a.date < b.date ? 1 : -1));
  console.log(JSON.stringify({ mailbox: user, total, items: out }, null, 1).slice(0, 6000));
})();
