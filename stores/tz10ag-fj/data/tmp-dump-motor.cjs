const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const f=await call('query($id:ID!){ theme(id:$id){ files(first:1,filenames:["templates/product.1to1-motor.json"]){nodes{body{... on OnlineStoreThemeFileBodyText{content}}}} } }',{id:'gid://shopify/OnlineStoreTheme/189095772248'});
 const j=JSON.parse(f.data.theme.files.nodes[0].body.content);
 for(const s of Object.values(j.sections)){ console.log('SECTION',s.type); for(const [id,b] of Object.entries(s.blocks||{})) console.log('  block',id,b.type,JSON.stringify(b.settings).slice(0,300)); console.log('  settings:',JSON.stringify(s.settings).slice(0,400)); }
 const pl=j.sections[j.order[0]].blocks; 
})();
