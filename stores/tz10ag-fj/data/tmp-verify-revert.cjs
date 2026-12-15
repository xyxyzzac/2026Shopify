const fs=require('fs'),crypto=require('crypto');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const W=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const q='query($ids:[ID!]!,$n:[String!]!){ nodes(ids:$ids){ ... on OnlineStoreTheme { id files(first:4, filenames:$n){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } } }';
async function get(host,tok,ids,names){
 const r=await fetch('https://'+host+'/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':tok},body:JSON.stringify({query:q,variables:{ids:ids.map(i=>'gid://shopify/OnlineStoreTheme/'+i),n:names}})});
 const j=await r.json(); if(j.errors) console.log('ERR '+JSON.stringify(j.errors).slice(0,200)); return j.data.nodes;
}
(async()=>{
 const names=['snippets/media-thumb.liquid','assets/hdt-product-card.scss.css','snippets/card-product1.liquid','config/settings_data.json'];
 for(const [label,host,tok,ids] of [['GM','tz10ag-fj.myshopify.com',G,['189067198552','189088039000','189088202840']],['WC','xhj8pg-ir.myshopify.com',W,['190755537129','190777622761','190777721065']]])
  for(const n of await get(host,tok,ids,names)){
   const out=[];
   for(const f of n.files.nodes){ const c=f.body.content; out.push(f.filename.split('/').pop()+'='+c.length+'/'+crypto.createHash('sha256').update(c).digest('hex').slice(0,8)); }
   console.log(label+' '+n.id.split('/').pop()+' '+out.join(' | '));
  }
})();
