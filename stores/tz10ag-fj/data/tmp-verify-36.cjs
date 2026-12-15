const fs=require('fs'),crypto=require('crypto');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const W=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const names=[]; for(let i=1;i<=11;i++) names.push('snippets/card-product'+i+'.liquid');
const q='query($ids:[ID!]!,$n:[String!]!){ nodes(ids:$ids){ ... on OnlineStoreTheme { id role files(first:12, filenames:$n){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } } }';
async function get(host,tok,id){
 const r=await fetch('https://'+host+'/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':tok},body:JSON.stringify({query:q,variables:{ids:['gid://shopify/OnlineStoreTheme/'+id],n:names}})});
 const j=await r.json(); if(j.errors) console.log('ERR '+JSON.stringify(j.errors).slice(0,200)); return j.data.nodes[0];
}
(async()=>{
 const rows=[];
 for(const [label,host,tok,ids] of [['GM','tz10ag-fj.myshopify.com',G,['189067198552','189088039000','189088202840']],['WC','xhj8pg-ir.myshopify.com',W,['190755537129','190777622761','190777721065']]])
  for(const id of ids){ const n=await get(host,tok,id); const m={}; for(const f of n.files.nodes){ const c=f.body.content; m[f.filename]=crypto.createHash('sha256').update(c).digest('hex').slice(0,8); } rows.push({label,id,role:n.role,m}); }
 for(const r of rows) console.log(r.label+' '+r.id+' '+r.role+' '+JSON.stringify(r.m).slice(0,200)+'...');
 const gmMain=rows[0],gmCopy=rows[1],wcCopy=rows[4];
 const same=(a,b)=>Object.keys(a.m).every(k=>a.m[k]===b.m[k]);
 console.log('\nGM copy vs GM orange identical='+same(gmCopy,rows[2]));
 console.log('GM copy vs WC copy identical='+same(gmCopy,wcCopy));
 console.log('GM MAIN vs GM copy identical='+same(gmMain,gmCopy));
})();
