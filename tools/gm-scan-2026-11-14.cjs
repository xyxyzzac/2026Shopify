
const fs = require('fs');
const d = JSON.parse(fs.readFileSync('.tools/gm-mail-dump-2026-11-14.json','utf8'));
const kw = ['my order','order #','where is my','tracking','refund','return','damaged','wrong item','size','price','discount','coupon','stock','available','payment','checkout','cancel','address','deliver','ship'];
const out=[];
for (const m of d.INBOX.out.slice().sort((a,b)=>a.uid-b.uid)) {
  const t = (m.subject+' '+m.text).toLowerCase();
  const hits = kw.filter(k=>t.includes(k));
  out.push('uid'+m.uid+' hits=['+hits.join(',')+'] textlen='+m.text.length);
}
console.log('=== keyword scan ===');
console.log(out.join('\n'));
console.log('\n=== FULL phishing bodies ===');
for (const m of d.INBOX.out) if ([1,4,5,10].includes(m.uid)) { console.log('--- uid'+m.uid+' from '+m.from+' ---'); console.log(m.text); }
