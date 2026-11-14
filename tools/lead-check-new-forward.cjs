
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
  console.log('TOTAL', total);
  const rows=[];
  const start=Math.max(1,total-4);
  for await (const msg of c.fetch(start+':*',{source:true})) {
    const m=await simpleParser(msg.source);
    rows.push({uid:msg.uid,date:m.date,from:m.from?.value?.[0]?.address,subj:(m.subject||'').slice(0,50),att:(m.attachments||[]).length, text:(m.text||'').replace(/\s+/g,' ').slice(0,120)});
  }
  lock.release(); await c.logout();
  console.log(JSON.stringify(rows,null,1));
})();
