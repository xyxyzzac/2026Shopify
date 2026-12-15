const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));
(async()=>{const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T.access_token},body:JSON.stringify({query:'{themes(first:20){nodes{id name role}}}'})});
const j=await r.json();for(const n of j.data.themes.nodes){if(n.role!=='UNPUBLISHED')console.log(n.id,n.role,n.name)}})();
