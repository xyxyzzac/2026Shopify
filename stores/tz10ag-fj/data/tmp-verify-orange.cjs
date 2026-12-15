const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const W=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const q='query($ids:[ID!]!,$n:[String!]!){ nodes(ids:$ids){ ... on OnlineStoreTheme { id name role files(first:2, filenames:$n){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } } }';
const strip=(c)=>JSON.parse(c.replace(/^\s*\/\*[\s\S]*?\*\//,''));
async function get(host,tok,ids){
 const r=await fetch('https://'+host+'/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':tok},body:JSON.stringify({query:q,variables:{ids:ids.map(i=>'gid://shopify/OnlineStoreTheme/'+i),n:['config/settings_data.json']}})});
 const j=await r.json(); if(j.errors) console.log('ERR '+JSON.stringify(j.errors).slice(0,200));
 return j.data.nodes.map(n=>({id:n.id.split('/').pop(),role:n.role,s:strip(n.files.nodes[0].body.content).current}));
}
function stats(s){
 const schemes=Object.entries(s.color_schemes||{});
 const acc=schemes.filter(([k,v])=>v.settings&&v.settings.accent_color==='#C2410C').length;
 const sale=schemes.filter(([k,v])=>v.settings&&v.settings.sale_price==='#C2410C').length;
 const red=schemes.filter(([k,v])=>JSON.stringify(v).includes('#db1215')).map(([k])=>k);
 return 'schemes='+schemes.length+' accentOrange='+acc+' saleOrange='+sale+' redLeft='+JSON.stringify(red)+' focus='+s.color_focus+' freeShip='+s.free_shipping_amount;
}
(async()=>{
 for(const [label,host,tok,ids] of [['GM', 'tz10ag-fj.myshopify.com',G,['189088039000','189088202840']],['WC','xhj8pg-ir.myshopify.com',W,['190777622761','190777721065']]]){
  const rows=await get(host,tok,ids);
  for(const r of rows) console.log(label+' '+r.id+' role='+r.role+' :: '+stats(r.s));
 }
})();
