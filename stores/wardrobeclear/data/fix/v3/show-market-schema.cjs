const fs=require('fs');
const raw=fs.readFileSync('stores/wardrobeclear/data/fix/v3/introspect-market.json','utf8').replace(/^\uFEFF/,'');
const j=JSON.parse(raw);
function tn(t){if(!t)return '?';if(t.kind==='NON_NULL')return tn(t.ofType)+'!';if(t.kind==='LIST')return '['+tn(t.ofType)+']';return t.name;}
const d=j.data;
console.log('=== Market fields ===');
for(const f of d.market.fields){console.log(f.name,':',tn(f.type),'|',(f.description||'').replace(/\n/g,' ').slice(0,200));}
console.log('\n=== MarketUpdateInput fields ===');
for(const f of d.marketUpdateInput.inputFields){console.log(f.name,':',tn(f.type),'|',(f.description||'').replace(/\n/g,' ').slice(0,260));}
console.log('\n=== MarketRegion union possibleTypes ===',JSON.stringify(d.marketRegion.possibleTypes));
console.log('\n=== MarketRegionCountry fields ===',JSON.stringify(d.marketRegionCountry.fields));
