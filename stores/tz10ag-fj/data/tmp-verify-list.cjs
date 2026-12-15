const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const t=await call('query($id:ID!){ theme(id:$id){ files(first:3,filenames:["templates/index.json","templates/page.shop.json","config/settings_data.json"]){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}} } }',{id:'gid://shopify/OnlineStoreTheme/189095772248'});
 for(const n of t.data.theme.files.nodes){
  const c=n.body.content;
  console.log(n.filename,n.size,'| motor-scent=',(c.match(/"motor-scent"/g)||[]).length,'| glomyx-motor-scent=',(c.match(/glomyx-motor-scent/g)||[]).length,'| shop_grid_handles=',(c.match(/shop_grid_handles/g)||[]).length);
 }
})();
