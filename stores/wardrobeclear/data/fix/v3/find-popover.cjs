const fs=require('fs');
const raw=fs.readFileSync('stores/wardrobeclear/data/fix/v3/theme-filelist-copy.json','utf8').replace(/^\uFEFF/,'');
const j=JSON.parse(raw);
const files=j.data.theme.files.nodes.map(n=>n.filename);
console.log('count',files.length);
const hits=files.filter(f=>/popover|currency|language|locali|top-bar|header|footer|layout|theme\.liquid/i.test(f));
console.log('--- relevant ---');
console.log(hits.join('\n'));
