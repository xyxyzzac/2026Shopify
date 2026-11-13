const fs=require('fs');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const p1=read('stores/wardrobeclear/data/fix/v3/theme-filelist-p1.json');
const p2=read('stores/wardrobeclear/data/fix/v3/theme-filelist-p2.json');
const files=[...p1.data.theme.files.nodes,...p2.data.theme.files.nodes];
fs.writeFileSync('stores/wardrobeclear/data/fix/v3/theme-copy-allfiles.json',JSON.stringify(files,null,1));
const byExt={};
for(const f of files){const m=f.filename.match(/\.([a-z0-9]+)$/i);const ext=m?m[1].toLowerCase():'(none)';byExt[ext]=(byExt[ext]||0)+1;}
console.log('total files',files.length);
console.log(JSON.stringify(byExt,null,1));
const textExts=['liquid','json','css','scss','js','txt','xml','svg','md','map'];
const textFiles=files.filter(f=>{const m=f.filename.match(/\.([a-z0-9]+)$/i);return m&&textExts.includes(m[1].toLowerCase())});
console.log('text files',textFiles.length,'bytes total',textFiles.reduce((s,f)=>s+Number(f.size||0),0));
fs.writeFileSync('stores/wardrobeclear/data/fix/v3/theme-copy-textfiles.json',JSON.stringify(textFiles.map(f=>f.filename),null,1));
