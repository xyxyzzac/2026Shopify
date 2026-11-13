const fs=require('fs');
const raw=fs.readFileSync('stores/wardrobeclear/data/fix/v3/introspect-conditions.json','utf8').replace(/^\uFEFF/,'');
const j=JSON.parse(raw);const d=j.data;
function tn(t){if(!t)return '?';if(t.kind==='NON_NULL')return tn(t.ofType)+'!';if(t.kind==='LIST')return '['+tn(t.ofType)+']';return t.name;}
for(const k of Object.keys(d)){
  const t=d[k];
  console.log('=== '+k+' ('+(t?.name||'null')+') ===');
  if(!t){continue;}
  if(t.inputFields){for(const f of t.inputFields)console.log(' ',f.name,':',tn(f.type),'|',(f.description||'').replace(/\n/g,' ').slice(0,220));}
  else if(t.fields){for(const f of t.fields)console.log(' ',f.name,':',tn(f.type),f.isDeprecated?'DEPRECATED:'+f.deprecationReason:'','|',(f.description||'').replace(/\n/g,' ').slice(0,200));}
  else if(t.enumValues){console.log(t.enumValues.map(v=>v.name).join(', '));}
  console.log('');
}
