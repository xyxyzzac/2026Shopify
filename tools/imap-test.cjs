const { ImapFlow } = require('imapflow');
(async () => {
  const user = process.env.MAIL_USER;
  const pass = process.env.MAIL_PASS;
  const hosts = ['imap.share-email.com', 'mail.emaildee.com'];
  for (const host of hosts) {
    const client = new ImapFlow({ host, port: 993, secure: true, auth: { user, pass }, logger: false, tls: { rejectUnauthorized: false } });
    try {
      await client.connect();
      const lock = await client.getMailboxLock('INBOX');
      let count = 0, unseen = 0;
      try {
        count = client.mailbox.exists;
        const uids = await client.search({ seen: false }, { uid: true });
        unseen = (uids || []).length;
      } finally { lock.release(); }
      console.log(JSON.stringify({ host, ok: true, messages: count, unseen }));
      await client.logout();
      return;
    } catch (e) {
      console.log(JSON.stringify({ host, ok: false, err: (e.responseText || e.message || '').slice(0, 150) }));
      try { await client.logout(); } catch {}
    }
  }
  process.exit(1);
})();
