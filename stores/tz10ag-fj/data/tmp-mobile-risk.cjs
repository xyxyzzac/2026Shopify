const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const hs=['glomyx-motor-scent','merryglow-christmas-sky-projector-220307684601','diy-led-pixel-curtain-lights','glowlume-lights','christmas','brightmas-smart-balcony-lights','glomyx-4k-64mp-flip-screen-digital-camera'];
 for(const h of hs){
  const p=await call('query($h:String!){ productByHandle(handle:$h){ descriptionHtml } }',{h});
  const d=(p.data.productByHandle&&p.data.productByHandle.descriptionHtml)||'';
  const fixed=[...d.matchAll(/width:\s*(\d{3,4})px/g)].map(m=>+m[1]).filter(w=>w>600);
  const media=(d.match(/@media/g)||[]).length;
  const maxw=(d.match(/max-width/g)||[]).length;
  const pxFont=(d.match(/font-size:\s*\d{2}px/g)||[]).length;
  console.log(h.slice(0,34).padEnd(36),'len='+String(d.length).padEnd(7),'宽>600px='+fixed.length, fixed.slice(0,4).join(','),'| @media='+media,'| max-width='+maxw,'| 大字号='+pxFont);
 }
})();
