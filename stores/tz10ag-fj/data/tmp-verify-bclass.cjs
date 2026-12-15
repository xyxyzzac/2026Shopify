const fs=require('fs'),crypto=require('crypto');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const W=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const q='query($ids:[ID!]!,$n:[String!]!){ nodes(ids:$ids){ ... on OnlineStoreTheme { id role files(first:4, filenames:$n){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } } }';
async function get(host,tok,ids){
 const r=await fetch('https://'+host+'/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':tok},body:JSON.stringify({query:q,variables:{ids:ids.map(i=>'gid://shopify/OnlineStoreTheme/'+i),n:['assets/hdt-product-card.scss.css','config/settings_data.json']}})});
 const j=await r.json(); if(j.errors) console.log('ERR '+JSON.stringify(j.errors).slice(0,200));
 return j.data.nodes;
}
(async()=>{
 for(const [label,host,tok,ids] of [['GM','tz10ag-fj.myshopify.com',G,['189067198552','189088039000','189088202840']],['WC','xhj8pg-ir.myshopify.com',W,['190755537129','190777622761','190777721065']]]){
  for(const n of await get(host,tok,ids)){
   const css=n.files.nodes.find(f=>f.filename.includes('hdt-product-card')).body.content;
   const set=n.files.nodes.find(f=>f.filename.includes('settings_data')).body.content;
   const sha=crypto.createHash('sha256').update(css).digest('hex').slice(0,8);
   console.log(label+' '+n.id.split('/').pop()+' '+n.role+' cssLen='+css.length+' sha8='+sha+' settingsLen='+set.length+' markerStart='+/TYPE-A-B-CLASS-BEGIN|B-CLASS-BEGIN|BEGIN/.test(css)+' tailRules='+((css.match(/\.hdt-product-card/g)||[]).length));
  }
 }
})();
