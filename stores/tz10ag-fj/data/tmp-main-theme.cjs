const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));const G=T.access_token;
const q='{themes(first:30){nodes{id name role updatedAt}}}';
(async()=>{const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q})});const j=await r.json();for(const t of j.data.themes.nodes) console.log(t.role,String(t.id).split('/').pop(),t.name,t.updatedAt);})();
