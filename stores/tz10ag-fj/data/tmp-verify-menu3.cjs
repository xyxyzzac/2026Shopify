const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));const G=T.access_token;
const q=`query{ menus(first:10){nodes{handle title items{title url}}} }`;
(async()=>{const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q})});const j=await r.json();
console.log(JSON.stringify(j.errors||'none'));
if(j.data&&j.data.menus)for(const m of j.data.menus.nodes)console.log(m.handle,'|',m.title,'|',JSON.stringify(m.items.map(i=>i.title+' -> '+i.url)));
})();
