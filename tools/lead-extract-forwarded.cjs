
const fs=require('fs'); const path=require('path');
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const creds = JSON.parse(fs.readFileSync(path.join(__dirname,'..','.tools','secrets','mail-credentials.json'),'utf8'));
const outDir='.tools/forwarded-2026-11-14';
fs.mkdirSync(outDir,{recursive:true});
(async()=>{
  const user='support@wardrobeclear.com';
  const c = new ImapFlow({host:creds.host,port:creds.port,secure:true,auth:{user,pass:creds.accounts[user]},logger:false,tls:{rejectUnauthorized:false}});
  await c.connect();
  const lock=await c.getMailboxLock('INBOX');
  let idx=0; const rows=[];
  for await (const msg of c.fetch('10',{source:true})) {
    const m=await simpleParser(msg.source);
    for (const a of (m.attachments||[])) {
      idx++;
      const f=path.join(outDir, String(idx).padStart(2,'0')+'.eml');
      fs.writeFileSync(f, a.content);
      let sub=null;
      try {
        const em=await simpleParser(a.content);
        sub={idx, file:path.basename(f), from:em.from?.value?.[0]?.address, fromName:em.from?.value?.[0]?.name, date:em.date, subject:em.subject,
             text:(em.text||'').replace(/\s+/g,' ').slice(0,260), hasHtml:!!em.html, attachNames:(em.attachments||[]).map(x=>x.filename)};
      } catch(e){ sub={idx, file:path.basename(f), error:String(e.message)}; }
      rows.push(sub);
    }
  }
  lock.release(); await c.logout();
  fs.writeFileSync('.tools/forwarded-2026-11-14/index.json', JSON.stringify(rows,null,1));
  console.log('EXTRACTED', rows.length);
  for (const r of rows) console.log(JSON.stringify({i:r.idx, from:r.from, name:r.fromName, d:r.date, s:(r.subject||'').slice(0,55), t:(r.text||'').slice(0,140)}));
})();
