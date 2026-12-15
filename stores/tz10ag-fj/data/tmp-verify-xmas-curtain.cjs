const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 for(const h of ['christmas','diy-led-pixel-curtain-lights']){
  const p=await call('query($h:String!){ productByHandle(handle:$h){ handle templateSuffix variants(first:10){nodes{title sku price compareAtPrice inventoryQuantity}} media(first:20){nodes{id}} } }',{h});
  const pr=p.data.productByHandle;
  console.log('=== '+pr.handle+' suffix='+pr.templateSuffix+' media='+pr.media.nodes.length);
  pr.variants.nodes.forEach(v=>console.log('  '+v.title+' | sku='+v.sku+' | '+v.price+'/'+v.compareAtPrice+' | qty='+v.inventoryQuantity));
 }
})();
