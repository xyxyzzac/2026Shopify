const fs=require('fs');
const files=JSON.parse(fs.readFileSync('stores/wardrobeclear/data/fix/v3/theme-copy-allfiles.json','utf8'));
console.log('=== templates ===');for(const f of files)if(f.filename.startsWith('templates/'))console.log(f.size,f.filename);
const txt=fs.readFileSync('stores/wardrobeclear/data/fix/v3/theme-copy-scan/templates__product.json','utf8');
console.log('\n=== standard occurrences in product.json ===');
const lines=txt.split('\n');
lines.forEach((l,i)=>{const m=l.match(/standard/gi);if(m)console.log(i+1,m.length,l.trim().slice(0,120));});
