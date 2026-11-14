
const fs=require('fs'); const path=require('path');
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const creds = JSON.parse(fs.readFileSync(path.join(__dirname,'..','.tools','secrets','mail-credentials.json'),'utf8'));
(async()=>{
  const user='support@wardrobeclear.com';
  const c = new ImapFlow({host:creds.host,port:creds.port,secure:true,auth:{user,pass:creds.accounts[user]},logger:false,tls:{rejectUnauthorized:false}});
  await c.connect();
  const lock=await c.getMailboxLock('INBOX');
  for await (const msg of c.fetch('13:*',{source:true})) {
    const m=await simpleParser(msg.source);
    const t=(m.text||'');
    const addr=[...new Set(t.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)||[])].filter(a=>!/share-email|googlemail|google\.com/.test(a));
    console.log('--- uid', msg.uid, m.from?.value?.[0]?.address, '|', m.subject);
    console.log('ADDRS:', addr.join(', '));
    console.log('BODY:', t.replace(/\s+/g,' ').slice(0,420));
  }
  lock.release(); await c.logout();
})();
