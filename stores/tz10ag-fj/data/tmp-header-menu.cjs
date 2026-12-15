const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const q=`{theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(first:5,filenames:["sections/header-group.json","sections/header.liquid"]){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
let r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q})});
const j=await r.json(); if(j.errors)console.log(JSON.stringify(j.errors).slice(0,300));
for(const f of j.data.theme.files.nodes){
  const s=f.body.content;
  console.log('==',f.filename,f.size);
  const hits=[...s.matchAll(/menu[^,\n]{0,60}/g)].slice(0,12).map(m=>m[0].trim());
  console.log(hits.join(' || '));
}})();
