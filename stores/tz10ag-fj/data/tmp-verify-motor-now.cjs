const fs=require('fs');const crypto=require('crypto');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));
const names=['templates/product.1to1-motor.json'];
const q=`query($names:[String!]!){theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(first:250,filenames:$names){nodes{filename size updatedAt body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
(async()=>{const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T.access_token},body:JSON.stringify({query:q,variables:{names}})});
const j=await r.json();for(const f of j.data.theme.files.nodes){const s=f.body.content;
console.log('size',f.size,'chars',s.length,'bundle',(s.match(/custom_liquid_bundle/g)||[]).length,'select',(s.match(/gmx-model-select/g)||[]).length,'best',(s.match(/Best value/g)||[]).length);
}})();
