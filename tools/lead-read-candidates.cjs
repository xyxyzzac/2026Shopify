
const fs=require('fs');
const path=require('path');
const { simpleParser } = require('mailparser');
const dir='.tools/forwarded-2026-11-14';
const cand=[16,23,30,31,36,43,49,50,24,40,21,26,49];
(async()=>{
  for (const i of [...new Set(cand)].sort((a,b)=>a-b)) {
    const f=path.join(dir, String(i).padStart(2,'0')+'.eml');
    if (!fs.existsSync(f)) { console.log('MISSING', i); continue; }
    const em=await simpleParser(fs.readFileSync(f));
    const html=(em.html||'');
    const stripped=html.replace(/<style[\s\S]*?<\/style>/gi,'').replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
    console.log('==== idx', i, '|from:', em.from?.value?.[0]?.address, '|name:', em.from?.value?.[0]?.name, '|date:', em.date, '|subj:', JSON.stringify(em.subject));
    console.log('TEXT:', JSON.stringify((em.text||'').replace(/\s+/g,' ').slice(0,900)));
    if (stripped && stripped.length > 40) console.log('HTML:', JSON.stringify(stripped.slice(0,600)));
    console.log('MSGID:', em.messageId);
  }
})();
