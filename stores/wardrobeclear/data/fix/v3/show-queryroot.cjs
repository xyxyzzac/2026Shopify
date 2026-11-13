const fs=require('fs');
const raw=fs.readFileSync('stores/wardrobeclear/data/fix/v3/introspect-queryroot.json','utf8').replace(/^\uFEFF/,'');
const j=JSON.parse(raw);const d=j.data;
function tn(t){if(!t)return '?';if(t.kind==='NON_NULL')return tn(t.ofType)+'!';if(t.kind==='LIST')return '['+tn(t.ofType)+']';return t.name;}
console.log('=== QueryRoot fields with backup/region/location ===');
for(const f of d.q.fields){if(/backup|region|location|market/i.test(f.name))console.log(' ',f.name,'|',(f.description||'').replace(/\n/g,' ').slice(0,180));}
console.log('=== ShopAddress fields ===');
for(const f of (d.sa?.fields||[]))console.log(' ',f.name,':',tn(f.type),'|',(f.description||'').replace(/\n/g,' ').slice(0,140));
console.log('=== Shop all fields ===', d.shopApi.fields.map(f=>f.name).join(', '));
