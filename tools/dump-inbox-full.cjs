const fs = require('fs');
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const creds = JSON.parse(fs.readFileSync('.tools/secrets/mail-credentials.json', 'utf8'));
const user = process.argv[2];
const pass = creds.accounts[user];
(async () => {
  const client = new ImapFlow({ host: creds.host, port: creds.port, secure: true, auth: { user, pass }, logger: false, tls: { rejectUnauthorized: false } });
  await client.connect();
  const lock = await client.getMailboxLock('INBOX');
  const out = [];
  try {
    for await (const msg of client.fetch('1:*', { source: true })) {
      const m = await simpleParser(msg.source);
      out.push({
        uid: msg.uid,
        date: m.date ? new Date(m.date).toISOString() : '',
        from: m.from && m.from.value && m.from.value[0] ? m.from.value[0].address : '',
        name: m.from && m.from.value && m.from.value[0] ? (m.from.value[0].name || '') : '',
        subject: m.subject || '',
        text: (m.text || '').replace(/\r/g, '').slice(0, 1200),
      });
    }
  } finally { lock.release(); await client.logout(); }
  const tag = user.split('@')[1].split('.')[0];
  fs.writeFileSync('.tools/inbox-full-' + tag + '.json', JSON.stringify(out, null, 1));
  console.log('saved', out.length, 'to .tools/inbox-full-' + tag + '.json');
})();
