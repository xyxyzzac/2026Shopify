const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const q='query($q:String!){ products(first:20, query:$q){ nodes { id handle title status templateSuffix totalInventory variants(first:5){ nodes { id sku price compareAtPrice inventoryQuantity } } } } }';
const handles=['diy-led-pixel-curtain-lights','glowlume-lights','christmas','merryglow-christmas-sky-projector-220307684601','motor-scent','glomyx-4k-64mp-flip-screen-digital-camera','brightmas-smart-balcony-lights'];
(async()=>{
 for(const h of handles){
  const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:{q:'handle:'+h}})});
  const j=await r.json(); if(j.errors){console.log('ERR '+JSON.stringify(j.errors).slice(0,150)); continue;}
  const n=j.data.products.nodes[0];
  if(!n){ console.log(h+' -> NOT FOUND'); continue; }
  console.log(h+' | '+n.status+' suffix='+n.templateSuffix+' inv='+n.totalInventory+' | '+n.title.slice(0,40));
  n.variants.nodes.forEach(v=>console.log('    '+v.sku+' price='+v.price+' compare='+v.compareAtPrice+' qty='+v.inventoryQuantity));
 }
})();
