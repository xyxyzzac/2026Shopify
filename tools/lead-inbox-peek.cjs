
const fs = require('fs');
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const path = require('path');
const creds = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '.tools', 'secrets', 'mail-credentials.json'), 'utf8'));
(async () => {
  for (const user of Object.keys(creds.accounts)) {
    const c = new ImapFlow({ host: creds.host, port: creds.port, secure: true, auth: { user, pass: creds.accounts[user] }, logger: false, tls: { rejectUnauthorized: false } });
    try {
      await c.connect();
      const lock = await c.getMailboxLock('INBOX');
      const total = c.mailbox.exists;
      const rows = [];
      if (total > 0) {
        const start = Math.max(1, total - 9);
        for await (const msg of c.fetch(start + ':*', { source: true })) {
          const m = await simpleParser(msg.source);
          rows.push({ uid: msg.uid, date: m.date ? new Date(m.date).toISOString().slice(0,16) : '', from: (m.from?.value?.[0]?.address||''), subj: (m.subject||'').slice(0,70), text: (m.text||'').replace(/\s+/g,' ').slice(0,180) });
        }
      }
      lock.release();
      const sent = await c.getMailboxLock('Sent');
      const sentCount = c.mailbox.exists;
      sent.release();
      await c.logout();
      console.log(JSON.stringify({ user, inboxTotal: total, sentCount, rows }, null, 1));
    } catch (e) {
      console.log(JSON.stringify({ user, error: String(e.message) }, null, 1));
      try { await c.logout(); } catch {}
    }
  }
})();
