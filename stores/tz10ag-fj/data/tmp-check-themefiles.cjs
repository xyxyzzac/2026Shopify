const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const f=await call('query($id:ID!){ theme(id:$id){ files(filenames:["templates/product.1to1-motor.json","templates/product.1to1-curtain.json","templates/product.1to1-cam.json"]){ nodes{ filename size } } } }',{id:'gid://shopify/OnlineStoreTheme/189095968856'});
 console.log('curtainCopyHas='+JSON.stringify(f.data.theme.files.nodes));
 const g=await call('query($id:ID!){ theme(id:$id){ files(filenames:["templates/product.1to1-motor.json","templates/product.1to1-curtain.json"]){ nodes{ filename size } } } }',{id:'gid://shopify/OnlineStoreTheme/189095772248'});
 console.log('mainHas='+JSON.stringify(g.data.theme.files.nodes));
})();
