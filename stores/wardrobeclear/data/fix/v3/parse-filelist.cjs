const fs=require('fs');
const raw=fs.readFileSync('stores/wardrobeclear/data/fix/v3/theme-filelist-copy.json','utf8').replace(/^\uFEFF/,'');
const j=JSON.parse(raw);
if(j.errors){console.log('ERRORS',JSON.stringify(j.errors));process.exit(0)}
const t=j.data.theme;
console.log('theme',t.id,t.name,t.role,'updated',t.updatedAt);
const files=t.files.nodes.map(n=>n.filename);
console.log('file count',files.length);
const hits=files.filter(f=>/header|footer|locali|country|language|currency|top-bar/i.test(f));
console.log('--- matching files ---');
console.log(hits.join('\n'));
console.log('--- sections ---');
console.log(files.filter(f=>f.startsWith('sections/')).join('\n'));
console.log('--- snippets (first 80) ---');
console.log(files.filter(f=>f.startsWith('snippets/')).slice(0,80).join('\n'));
