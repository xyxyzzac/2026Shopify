const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const q=`query($q:String!){ products(first:10, query:$q){ nodes{ id handle title status totalInventory createdAt updatedAt descriptionHtml options{name values} media(first:5){nodes{mediaContentType alt}} variants(first:10){nodes{id title price compareAtPrice inventoryQuantity sku selectedOptions{name value}}} } } }`;
(async()=>{
 for (const term of ['motor-scent','glomyx-motor-scent']){
  const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:{q:'handle:'+term}})});
  const j=await r.json();
  console.log('=== '+term+' errors='+JSON.stringify(j.errors||null));
  (j.data.products.nodes||[]).forEach(p=>{
   console.log(p.handle+' | '+p.title+' | '+p.status+' | inv='+p.totalInventory+' | descLen='+(p.descriptionHtml||'').length+' | media='+p.media.nodes.length);
   console.log('  options='+JSON.stringify(p.options));
   p.variants.nodes.forEach(v=>console.log('   '+v.id.split('/').pop()+' '+v.title+' | '+v.price+' | '+v.compareAtPrice+' | qty='+v.inventoryQuantity+' | sku='+v.sku));
  });
 }
})();
