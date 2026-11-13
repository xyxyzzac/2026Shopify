const fs=require('fs');
const raw=fs.readFileSync('stores/wardrobeclear/data/fix/v3/introspect-mutations.json','utf8').replace(/^\uFEFF/,'');
const j=JSON.parse(raw);
const fields=j.data.__schema.mutationType.fields;
const hits=fields.filter(f=>/market|deliver|shipping|region|zone/i.test(f.name));
for(const f of hits){console.log('MUTATION',f.name);console.log('  desc:',(f.description||'').replace(/\n/g,' ').slice(0,300));}
console.log('total mutations:',fields.length);
