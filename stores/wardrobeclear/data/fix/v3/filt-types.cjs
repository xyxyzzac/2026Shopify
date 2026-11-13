const fs=require('fs');
const raw=fs.readFileSync('stores/wardrobeclear/data/fix/v3/introspect-types.json','utf8').replace(/^\uFEFF/,'');
const j=JSON.parse(raw);
const names=j.data.__schema.types.map(t=>t.name);
const hits=names.filter(n=>/condition|region|market/i.test(n));
console.log(hits.join('\n'));
