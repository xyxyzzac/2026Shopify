
const fs=require('fs'); const path=require('path');
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const creds = JSON.parse(fs.readFileSync(path.join(__dirname,'..','.tools','secrets','mail-credentials.json'),'utf8'));
(async()=>{
  const user='support@wardrobeclear.com';
  const c = new ImapFlow({host:creds.host,port:creds.port,secure:true,auth:{user,pass:creds.accounts[user]},logger:false,tls:{rejectUnauthorized:false}});
  await c.connect();
  const inbox = await c.getMailboxLock('INBOX'); const inboxTotal=c.mailbox.exists; inbox.release();
  const lock=await c.getMailboxLock('Sent');
  const total=c.mailbox.exists;
  const rows=[];
  for await (const msg of c.fetch('1:*',{envelope:true, headers:['in-reply-to']})) {
    rows.push({uid:msg.uid, to:(msg.envelope.to||[]).map(x=>x.address).join(','), subj:(msg.envelope.subject||'').slice(0,55), date:msg.envelope.date});
  }
  lock.release(); await c.logout();
  const today = rows.filter(r => r.date && new Date(r.date) > new Date('2026-11-14T16:00:00Z'));
  console.log(JSON.stringify({inboxTotal, sentTotal: total, sentToday: today.length, last3: rows.slice(-3)}, null, 1));
})();
