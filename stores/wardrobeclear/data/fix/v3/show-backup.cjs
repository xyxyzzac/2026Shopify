const fs=require('fs');
const raw=fs.readFileSync('stores/wardrobeclear/data/fix/v3/introspect-backup.json','utf8').replace(/^\uFEFF/,'');
const j=JSON.parse(raw);const d=j.data;
function tn(t){if(!t)return '?';if(t.kind==='NON_NULL')return tn(t.ofType)+'!';if(t.kind==='LIST')return '['+tn(t.ofType)+']';return t.name;}
console.log('=== BackupRegionUpdateInput ===');
for(const f of (d.backupInput?.inputFields||[]))console.log(' ',f.name,':',tn(f.type),'|',(f.description||'').replace(/\n/g,' ').slice(0,220));
console.log('=== BackupRegionUpdatePayload ===');
for(const f of (d.backupPayload?.fields||[]))console.log(' ',f.name,':',tn(f.type));
console.log('=== Shop fields matching country/backup/home ===');
for(const f of d.shopType.fields){if(/country|backup|home|region/i.test(f.name))console.log(' ',f.name,':',tn(f.type),f.isDeprecated?'DEPRECATED:'+f.deprecationReason:'','|',(f.description||'').replace(/\n/g,' ').slice(0,180));}
console.log('=== backupRegionUpdate mutation args ===');
for(const f of d.backupMutation.__schema.mutationType.fields){if(/backup/i.test(f.name)){console.log(f.name,JSON.stringify(f.args));}}
