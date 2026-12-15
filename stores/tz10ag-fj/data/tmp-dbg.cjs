const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));
const names=['templates/product.1to1-motor.json','templates/product.1to1-cam.json'];
const q=`query($names:[String!]!){theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(first:250,filenames:$names){nodes{filename size}}}}`;
(async()=>{const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T.access_token},body:JSON.stringify({query:q,variables:{names}})});
console.log(r.status, JSON.stringify(await r.json()).slice(0,900));})();
