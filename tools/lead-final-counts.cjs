
const fs=require('fs'); const path=require('path');
const { ImapFlow } = require('imapflow');
const creds = JSON.parse(fs.readFileSync(path.join(__dirname,'..','.tools','secrets','mail-credentials.json'),'utf8'));
(async()=>{
  for (const user of Object.keys(creds.accounts)) {
    const c = new ImapFlow({host:creds.host,port:creds.port,secure:true,auth:{user,pass:creds.accounts[user]},logger:false,tls:{rejectUnauthorized:false}});
    await c.connect();
    const lock=await c.getMailboxLock('INBOX');
    const st = c.mailbox;
    const info = {user, inbox: st.exists, unread: st.unseen, uidNext: st.uidNext};
    const last = [];
    for await (const msg of c.fetch((st.exists)+':'+(st.exists), {envelope:true})) last.push({uid:msg.uid, date: msg.envelope.date, subj: (msg.envelope.subject||'').slice(0,40)});
    lock.release();
    const s=await c.getMailboxLock('Sent'); info.sent=c.mailbox.exists; s.release();
    await c.logout();
    console.log(JSON.stringify({...info, last}));
  }
})();
