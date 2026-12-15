const fs=require('fs');
const { ImapFlow } = require('imapflow');
const creds=JSON.parse(fs.readFileSync('.tools/secrets/mail-credentials.json','utf8'));
const acct=process.argv[2];
const pass=creds.accounts[acct];
(async()=>{
  const c=new ImapFlow({host:creds.host,port:creds.port,secure:true,auth:{user:acct,pass},logger:false,tls:{rejectUnauthorized:false}});
  await c.connect();
  const lock=await c.getMailboxLock('INBOX');
  try {
    for (const q of [{text:'19013470355689'},{subject:'19013470355689'},{from:'shopify'},{subject:'order'}]) {
      try { const res=await c.search(q,{uid:true}); console.log(JSON.stringify(q), 'count=', res.length, 'last=', res.slice(-3).join(',')); }
      catch(e){ console.log(JSON.stringify(q), 'ERR', e.message); }
    }
  } finally { lock.release(); await c.logout(); }
})().catch(e=>console.log('ERR',e.message));