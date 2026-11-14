
const fs=require('fs'); const path=require('path');
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const creds = JSON.parse(fs.readFileSync(path.join(__dirname,'..','.tools','secrets','mail-credentials.json'),'utf8'));
const outDir='.tools/forwarded-2026-11-15';
fs.mkdirSync(outDir,{recursive:true});
(async()=>{
  const user='support@wardrobeclear.com';
  const c = new ImapFlow({host:creds.host,port:creds.port,secure:true,auth:{user,pass:creds.accounts[user]},logger:false,tls:{rejectUnauthorized:false}});
  await c.connect();
  const lock=await c.getMailboxLock('INBOX');
  let idx=0; const rows=[];
  for await (const msg of c.fetch('12',{source:true})) {
    const m=await simpleParser(msg.source);
    console.log('FORWARD FROM', m.from?.value?.[0]?.address, 'DATE', m.date, 'ATTACH', (m.attachments||[]).length, 'SUBJ', JSON.stringify(m.subject));
    for (const a of (m.attachments||[])) {
      idx++;
      const f=path.join(outDir, String(idx).padStart(2,'0')+'.eml');
      fs.writeFileSync(f, a.content);
      let sub=null;
      try {
        const em=await simpleParser(a.content);
        sub={idx, file:path.basename(f), from:em.from?.value?.[0]?.address, fromName:em.from?.value?.[0]?.name, date:em.date, subject:em.subject,
             msgid:em.messageId, text:(em.text||'').replace(/\s+/g,' ').slice(0,400),
             html:(em.html||'').replace(/<style[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim().slice(0,300)};
      } catch(e){ sub={idx, file:path.basename(f), error:String(e.message)}; }
      rows.push(sub);
    }
  }
  lock.release(); await c.logout();
  fs.writeFileSync(path.join(outDir,'index.json'), JSON.stringify(rows,null,1));
  console.log(JSON.stringify(rows,null,1));
})();
