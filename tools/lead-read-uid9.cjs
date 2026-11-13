
const fs = require('fs');
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const creds = JSON.parse(fs.readFileSync('.tools/secrets/mail-credentials.json','utf8'));
(async () => {
  const user='support@wardrobeclear.com';
  const c = new ImapFlow({host:creds.host,port:creds.port,secure:true,auth:{user,pass:creds.accounts[user]},logger:false,tls:{rejectUnauthorized:false}});
  await c.connect();
  const lock = await c.getMailboxLock('INBOX');
  for await (const msg of c.fetch('9:*', {source:true, envelope:true})) {
    const m = await simpleParser(msg.source);
    console.log('DATE', m.date, 'FROM', JSON.stringify(m.from), 'SUBJ', m.subject);
    console.log('TEXT:', (m.text||'').slice(0,1200));
  }
  lock.release(); await c.logout();
})();
