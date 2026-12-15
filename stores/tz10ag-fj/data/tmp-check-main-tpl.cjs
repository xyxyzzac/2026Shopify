const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const t=await call('query{ themes(first:30){ nodes{ id name role } } }');
 const main=t.data.themes.nodes.find(x=>x.role==='MAIN');
 const f=await call('query($id:ID!,$names:[String!]){ theme(id:$id){ files(first:250, filenames:$names){ nodes{ filename size } } } }',{id:main.id,names:['templates/product.1to1.json','templates/product.1to1-cam.json','templates/product.christmas.json','templates/product.1to1-motor.json','templates/product.1to1-curtain.json']});
 console.log('MAIN '+main.id+' files='+JSON.stringify(f.data.theme.files.nodes));
 for(const h of ['brightmas-smart-balcony-lights','glomyx-4k-64mp-flip-screen-digital-camera','christmas','glomyx-motor-scent']){
  const p=await call('query($h:String!){ productByHandle(handle:$h){ handle templateSuffix status } }',{h});
  console.log(JSON.stringify(p.data.productByHandle));
 }
})();
