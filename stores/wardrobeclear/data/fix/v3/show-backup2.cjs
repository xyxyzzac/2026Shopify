const fs=require('fs');
const raw=fs.readFileSync('stores/wardrobeclear/data/fix/v3/introspect-backup.json','utf8').replace(/^\uFEFF/,'');
const j=JSON.parse(raw);
console.log('top keys',Object.keys(j),'errors',JSON.stringify(j.errors||null).slice(0,600));
console.log('data keys',Object.keys(j.data||{}));
const d=j.data||{};
function tn(t){if(!t)return '?';if(t.kind==='NON_NULL')return tn(t.ofType)+'!';if(t.kind==='LIST')return '['+tn(t.ofType)+']';return t.name;}
console.log('=== Shop fields containing address/country ===');
for(const f of (d.shopType?.fields||[])){if(/address|country/i.test(f.name))console.log(' ',f.name,':',tn(f.type),'|',(f.description||'').slice(0,140));}
console.log('=== mutation fields with backup ===');
const mm=(d.backupMutation||d.bm||{});
console.log(JSON.stringify(mm).slice(0,1500));
