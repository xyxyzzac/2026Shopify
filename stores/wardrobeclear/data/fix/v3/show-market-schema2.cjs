const fs=require('fs');
const raw=fs.readFileSync('stores/wardrobeclear/data/fix/v3/introspect-market2.json','utf8').replace(/^\uFEFF/,'');
const j=JSON.parse(raw);const d=j.data;
function tn(t){if(!t)return '?';if(t.kind==='NON_NULL')return tn(t.ofType)+'!';if(t.kind==='LIST')return '['+tn(t.ofType)+']';return t.name;}
console.log('=== Market fields (incl deprecated) ===');
for(const f of d.market.fields){console.log(f.name,':',tn(f.type),f.isDeprecated?('DEPRECATED: '+(f.deprecationReason||'')):'');}
console.log('\n=== MarketUpdateInput fields (incl deprecated) ===');
for(const f of d.marketUpdateInput.inputFields){console.log(f.name,':',tn(f.type),f.isDeprecated?('DEPRECATED: '+(f.deprecationReason||'')):'');}
console.log('\n=== MarketConditions ===');
console.log(JSON.stringify(d.marketConditions,null,1).slice(0,2500));
console.log('\n=== MarketConditionsUpdateInput ===');
console.log(JSON.stringify(d.marketConditionsInput,null,1).slice(0,2500));
