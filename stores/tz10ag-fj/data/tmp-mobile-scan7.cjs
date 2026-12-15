const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
const H=['brightmas-smart-balcony-lights','glomyx-4k-64mp-flip-screen-digital-camera','glomyx-motor-scent','diy-led-pixel-curtain-lights','glowlume-lights','christmas','merryglow-christmas-sky-projector-220307684601'];
(async()=>{
 for(const h of H){
  const p=await call('query($h:String!){ productByHandle(handle:$h){ descriptionHtml templateSuffix title } }',{h});
  const pr=p.data.productByHandle;
  if(!pr){console.log(h,'MISSING');continue;}
  const d=pr.descriptionHtml;
  const widths=[...d.matchAll(/(?:min-)?width\s*:\s*(\d+)px/g)].map(m=>+m[1]);
  const big=widths.filter(w=>w>375);
  const medias=(d.match(/@media/g)||[]).length;
  const tables=(d.match(/<table/g)||[]).length, iframes=(d.match(/<iframe/g)||[]).length, videos=(d.match(/<video/g)||[]).length;
  const fixedImgs=[...d.matchAll(/<img[^>]*width="(\d+)"/g)].map(m=>+m[1]).filter(w=>w>375).length;
  console.log(pr.title.slice(0,28).padEnd(30),'suffix='+String(pr.templateSuffix).padEnd(12),'len='+String(d.length).padEnd(6),'px>375='+String(big.length).padEnd(3),'max='+String(Math.max(0,...widths)).padEnd(5),'@media='+String(medias).padEnd(3),'table='+tables,'iframe='+iframes,'video='+videos,'imgw>375='+fixedImgs);
 }
})();
