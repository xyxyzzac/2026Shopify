const fs=require('fs');
const tok=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const SHOP='tz10ag-fj.myshopify.com';
const handles=['brightmas-smart-balcony-lights','diy-led-pixel-curtain-lights','glowlume-lights','christmas','merryglow-christmas-sky-projector-220307684601','glomyx-motor-scent','glomyx-4k-64mp-flip-screen-digital-camera'];
const q=`query($h:String!){productByHandle(handle:$h){id title handle status templateSuffix featuredImage{altText url} images(first:3){nodes{altText url}} variants(first:30){nodes{title price compareAtPrice sku inventoryQuantity}}}}`;
(async()=>{
 const out=[];
 for(const h of handles){
  const r=await fetch(`https://${SHOP}/admin/api/2025-07/graphql.json`,{method:'POST',headers:{'X-Shopify-Access-Token':tok,'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:{h}})});
  const j=await r.json();
  const p=j.data&&j.data.productByHandle;
  if(!p){out.push({handle:h,error:JSON.stringify(j.errors||j).slice(0,300)});continue;}
  out.push({handle:h,title:p.title,status:p.status,suffix:p.templateSuffix,
   featured:p.featuredImage?{alt:p.featuredImage.altText,url:p.featuredImage.url.split('/').pop().split('?')[0]}:null,
   images:p.images.nodes.map(i=>i.altText),
   vars:p.variants.nodes.map(v=>({t:v.title,price:v.price,compare:v.compareAtPrice,sku:v.sku,qty:v.inventoryQuantity}))});
 }
 fs.writeFileSync('stores/tz10ag-fj/data/tmp-home-seven.json',JSON.stringify(out,null,1));
 for(const o of out){
  if(o.error){console.log(o.handle,'ERR',o.error);continue;}
  const v=o.vars[0]||{};
  console.log(`${o.handle} | ${o.title} | ${o.status} | suffix=${o.suffix} | v1=${v.t} ${v.price}/${v.compare} | imgs=${o.images.length} | alt0=${(o.images[0]||'').slice(0,40)}`);
 }
})();
