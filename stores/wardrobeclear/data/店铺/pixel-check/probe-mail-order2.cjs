const fs=require('fs');
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const creds=JSON.parse(fs.readFileSync('.tools/secrets/mail-credentials.json','utf8'));
const pass=creds.accounts['support@wardrobeclear.com'];
(async()=>{
  const c=new ImapFlow({host:creds.host,port:creds.port,secure:true,auth:{user:'support@wardrobeclear.com',pass},logger:false,tls:{rejectUnauthorized:false}});
  await c.connect();
  const lock=await c.getMailboxLock('INBOX');
  try {
    const res=await c.search({or:[{subject:'order'},{from:'shopify'}]},{uid:true});
    console.log('MATCH UIDS', res.join(','));
    for (const uid of res.slice(-8)) {
      const m=await c.fetchOne(uid,{envelope:true,source:true});
      if(!m) continue;
      const p=await simpleParser(m.source);
      const txt=(p.text||'').replace(/\s+/g,' ').slice(0,300);
      console.log('--- uid',uid,'|',p.date&&new Date(p.date).toISOString(),'|from',p.from&&p.from.text,'|subj',p.subject);
      console.log('   ',txt);
    }
  } finally { lock.release(); await c.logout(); }
})().catch(e=>console.log('ERR',e.message));