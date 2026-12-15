const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const f=await call('query($id:ID!){ theme(id:$id){ files(first:1,filenames:["templates/product.1to1-motor.json"]){nodes{body{... on OnlineStoreThemeFileBodyText{content}}}} } }',{id:'gid://shopify/OnlineStoreTheme/189095772248'});
 let c=f.data.theme.files.nodes[0].body.content.replace(/^\s*\/\*[\s\S]*?\*\/\s*/,'');
 const j=JSON.parse(c);
 for(const [sid,s] of Object.entries(j.sections)){
  console.log('SECTION',sid,s.type,'blocks='+Object.keys(s.blocks||{}).length);
  for(const [id,b] of Object.entries(s.blocks||{})) console.log('  '+id+' ['+b.type+'] '+JSON.stringify(b.settings).slice(0,260));
 }
})();
