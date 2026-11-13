
const fs=require('fs'); const path=require('path');
const { ImapFlow } = require('imapflow');
const creds = JSON.parse(fs.readFileSync(path.join(__dirname,'..','.tools','secrets','mail-credentials.json'),'utf8'));
(async()=>{
  for (const user of Object.keys(creds.accounts)) {
    const c = new ImapFlow({host:creds.host,port:creds.port,secure:true,auth:{user,pass:creds.accounts[user]},logger:false,tls:{rejectUnauthorized:false}});
    await c.connect();
    const lock=await c.getMailboxLock('INBOX');
    const total=c.mailbox.exists;
    let unread=0; const rows=[];
    for await (const msg of c.fetch('1:*', {envelope:true, flags:true})) {
      const seen = msg.flags && [...msg.flags].some(f=>/\\Seen/i.test(f));
      if (!seen) unread++;
      rows.push({uid: msg.uid, seen: !!seen});
    }
    lock.release(); await c.logout();
    console.log(JSON.stringify({user, total, unread, unseenUids: rows.filter(r=>!r.seen).map(r=>r.uid)}));
  }
})();
