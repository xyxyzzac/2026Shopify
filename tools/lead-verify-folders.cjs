
const fs=require('fs'); const path=require('path');
const { ImapFlow } = require('imapflow');
const creds = JSON.parse(fs.readFileSync(path.join(__dirname,'..','.tools','secrets','mail-credentials.json'),'utf8'));
(async()=>{
  for (const user of Object.keys(creds.accounts)) {
    const c = new ImapFlow({host:creds.host,port:creds.port,secure:true,auth:{user,pass:creds.accounts[user]},logger:false,tls:{rejectUnauthorized:false}});
    await c.connect();
    const out={user};
    for (const mb of ['INBOX','Sent','Drafts','Trash']) {
      try { const lock=await c.getMailboxLock(mb); out[mb]=c.mailbox.exists; lock.release(); } catch(e){ out[mb]='ERR'; }
    }
    await c.logout();
    console.log(JSON.stringify(out));
  }
})();
