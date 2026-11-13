const fs=require('fs');
const files=JSON.parse(fs.readFileSync('stores/wardrobeclear/data/fix/v3/theme-copy-allfiles.json','utf8'));
const byExt={};
for(const f of files){const m=f.filename.match(/\.([a-z0-9]+)$/i);const ext=m?m[1].toLowerCase():'(none)';byExt[ext]=byExt[ext]||{n:0,b:0};byExt[ext].n++;byExt[ext].b+=Number(f.size||0);}
console.log(JSON.stringify(byExt,null,1));
const sorted=[...files].sort((a,b)=>Number(b.size)-Number(a.size)).slice(0,20);
for(const f of sorted)console.log(f.size,f.filename);
