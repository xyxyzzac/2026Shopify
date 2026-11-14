
const fs=require('fs'); const path=require('path');
const { simpleParser } = require('mailparser');
(async()=>{
  const map={};
  const d1='.tools/forwarded-2026-11-14';
  for (const f of fs.readdirSync(d1)) {
    if (!f.endsWith('.eml')) continue;
    const idx=Number(f.replace('.eml',''));
    try { const em=await simpleParser(fs.readFileSync(path.join(d1,f))); map[idx]=em.messageId; } catch(e){}
  }
  fs.writeFileSync('.tools/msgids-batch1.json', JSON.stringify(map,null,1));
  console.log('batch1 msgids:', Object.keys(map).length);
  console.log('sample:', JSON.stringify(Object.entries(map).slice(0,3)));
  // batch2 from index
  const idx2=JSON.parse(fs.readFileSync('.tools/forwarded-2026-11-15/index.json','utf8'));
  const map2={}; for (const r of idx2) map2[r.idx]=r.msgid;
  fs.writeFileSync('.tools/msgids-batch2.json', JSON.stringify(map2,null,1));
  console.log('batch2 msgids:', JSON.stringify(map2));
})();
