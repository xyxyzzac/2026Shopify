const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 for(const h of ['glowlume-lights','diy-led-pixel-curtain-lights']){
  const p=await call('query($h:String!){ productByHandle(handle:$h){ handle templateSuffix status descriptionHtml options{name values} variants(first:10){nodes{id title price compareAtPrice inventoryQuantity sku}} media(first:30){nodes{id}} } }',{h});
  const pr=p.data.productByHandle; const d=pr.descriptionHtml||'';
  console.log('=== '+pr.handle+' suffix='+pr.templateSuffix+' descLen='+d.length+' h2='+(d.match(/<h2/g)||[]).length+' img='+(d.match(/<img/g)||[]).length+' video='+(d.match(/<video|youtube|vimeo/g)||[]).length+' cdn='+(d.match(/cdn\.shopify\.com/g)||[]).length+' media='+pr.media.nodes.length);
  console.log('    bdzuml='+(d.match(/bdzuml/gi)||[]).length+' glowlume='+(d.match(/glowlume/gi)||[]).length+' myshopline='+(d.match(/myshopline/g)||[]).length+' script='+(d.match(/<script/g)||[]).length+' badge='+(d.match(/30-day returns/g)||[]).length);
  console.log('    options='+JSON.stringify(pr.options));
  console.log('    variants='+JSON.stringify(pr.variants.nodes.map(v=>[v.title,v.price,v.compareAtPrice,v.inventoryQuantity,v.sku])));
 }
})();
