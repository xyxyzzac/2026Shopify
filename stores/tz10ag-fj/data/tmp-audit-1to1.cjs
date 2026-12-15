const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
const H=['brightmas-smart-balcony-lights','glomyx-4k-64mp-flip-screen-digital-camera','christmas','glomyx-motor-scent','diy-led-pixel-curtain-lights','glowlume-lights','merryglow-christmas-sky-projector-220307684601'];
(async()=>{
 console.log('handle|suffix|descLen|h2|h3|img|video|cdn|reviewsMarks|skuNull|media|sku');
 for(const h of H){
  const p=await call('query($h:String!){ productByHandle(handle:$h){ templateSuffix handle descriptionHtml media(first:40){nodes{id}} variants(first:40){nodes{sku price compareAtPrice}} } }',{h});
  const pr=p.data.productByHandle; if(!pr){console.log(h+'|MISSING');continue;}
  const d=pr.descriptionHtml||'';
  const rev=((d.match(/review|Review|Trustpilot|★/g)||[]).length);
  const skuNull=pr.variants.nodes.filter(v=>!v.sku).length;
  console.log([pr.handle,pr.templateSuffix,d.length,(d.match(/<h2/g)||[]).length,(d.match(/<h3/g)||[]).length,(d.match(/<img/g)||[]).length,(d.match(/<video|youtube|vimeo/g)||[]).length,(d.match(/cdn\.shopify\.com/g)||[]).length,rev,skuNull+'/'+pr.variants.nodes.length,pr.media.nodes.length,pr.variants.nodes.map(v=>v.sku).join(',')].join('|'));
 }
})();
