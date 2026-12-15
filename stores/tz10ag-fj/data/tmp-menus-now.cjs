const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const q=`{menus(first:20){nodes{id handle title items{title type url items{title url}}}}}`;
let r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q})});
const j=await r.json();
if(j.errors)console.log(JSON.stringify(j.errors).slice(0,300));
for(const m of j.data.menus.nodes){console.log(m.handle,'|',m.title,'| items:',m.items.map(i=>i.title+'->'+i.url).join(' , '));}
})();
