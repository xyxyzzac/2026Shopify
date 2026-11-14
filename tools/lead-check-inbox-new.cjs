
const fs=require('fs'); const path=require('path');
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const creds = JSON.parse(fs.readFileSync(path.join(__dirname,'..','.tools','secrets','mail-credentials.json'),'utf8'));
(async()=>{
  const user='support@wardrobeclear.com';
  const c = new ImapFlow({host:creds.host,port:creds.port,secure:true,auth:{user,pass:creds.accounts[user]},logger:false,tls:{rejectUnauthorized:false}});
  await c.connect();
  const lock=await c.getMailboxLock('INBOX');
  const total=c.mailbox.exists;
  const rows=[];
  for await (const msg of c.fetch('13:*',{source:true})) {
    const m=await simpleParser(msg.source);
    rows.push({uid:msg.uid, from:m.from?.value?.[0]?.address, subj:(m.subject||'').slice(0,70), date:m.date, text:(m.text||'').replace(/\s+/g,' ').slice(0,200)});
  }
  lock.release(); await c.logout();
  console.log(JSON.stringify(rows,null,1));
})();
