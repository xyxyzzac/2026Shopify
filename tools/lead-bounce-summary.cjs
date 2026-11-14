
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
  const bounces=[];
  for await (const msg of c.fetch('13:*',{source:true})) {
    const m=await simpleParser(msg.source);
    const t=(m.text||'');
    const from=m.from?.value?.[0]?.address||'';
    const addrs=[...new Set(t.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)||[])].filter(a=>!/share-email|googlemail|google\.com|wardrobeclear\.com/.test(a));
    bounces.push({uid:msg.uid, from, subj:(m.subject||'').slice(0,40), addrs:addrs.slice(0,2), reason:(t.match(/\b(5\d\d|4\d\d)[^.]*/)||[])[0]?.slice(0,90)});
  }
  lock.release(); await c.logout();
  console.log(JSON.stringify({inboxTotal:total, bounceCount:bounces.length, bounces},null,1));
})();
