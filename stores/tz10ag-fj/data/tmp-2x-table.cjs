const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const q='query($h:String!){ productByHandle(handle:$h){ handle title variants(first:10){ nodes { sku price compareAtPrice } } } }';
const hs=['diy-led-pixel-curtain-lights','glowlume-lights','christmas','merryglow-christmas-sky-projector-220307684601','motor-scent'];
(async()=>{
 for(const h of hs){
  const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:{h}})});
  const j=await r.json(); if(j.errors){console.log('ERR '+JSON.stringify(j.errors).slice(0,120)); continue;}
  const p=j.data.productByHandle; console.log(h+' :: '+p.title.slice(0,34));
  for(const v of p.variants.nodes){ const cur=parseFloat(v.price); console.log('   price='+cur.toFixed(2)+' -> 2x='+(cur*2).toFixed(2)+' (now compare='+v.compareAtPrice+')'); }
 }
})();
