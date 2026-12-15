const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const t=await call('query($id:ID!){ theme(id:$id){ id name files(first:5,filenames:["templates/product.1to1-proj.json"]){nodes{filename size checksum}} } }',{id:'gid://shopify/OnlineStoreTheme/189095772248'});
 console.log(JSON.stringify(t).slice(0,1200));
})();
