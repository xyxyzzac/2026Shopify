const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
const P=['Ships within','Free shipping','Worldwide delivery','30-day returns','Secure payments','business days','48 hours'];
const H=['brightmas-smart-balcony-lights','glomyx-4k-64mp-flip-screen-digital-camera','glomyx-motor-scent','diy-led-pixel-curtain-lights','glowlume-lights','christmas','merryglow-christmas-sky-projector-220307684601'];
(async()=>{
 const f=await call('query($id:ID!,$fn:[String!]!){ theme(id:$id){ files(first:20,filenames:$fn){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}} } }',{id:'gid://shopify/OnlineStoreTheme/189095772248',fn:['templates/product.1to1.json','templates/product.1to1-cam.json','templates/product.1to1-motor.json','templates/product.1to1-curtain.json','templates/product.1to1-glow.json','templates/product.1to1-xmas.json','templates/product.1to1-proj.json','templates/product.json']});
 const tpl={};
 for(const n of f.data.theme.files.nodes) tpl[n.filename]=n.body.content;
 for(const h of H){
  const p=await call('query($h:String!){ productByHandle(handle:$h){ templateSuffix descriptionHtml } }',{h});
  const pr=p.data.productByHandle; if(!pr){console.log(h,'MISSING');continue;}
  const d=pr.descriptionHtml; const t=tpl['templates/product.'+(pr.templateSuffix?('1to1'+ (pr.templateSuffix==='1to1'?'':'-'+pr.templateSuffix.split('-')[1])):'')+'.json'];
  const tf=tpl[Object.keys(tpl).find(k=>k.includes(pr.templateSuffix||'zzz'))]||'';
  const rows=[];
  for(const s of P){
   const inD=(d.split(s).length-1), inT=(tf.split(s).length-1);
   if(inD||inT) rows.push(s+': desc='+inD+' tpl='+inT);
  }
  console.log('\n'+(pr.templateSuffix||'default').padEnd(12)+h);
  rows.forEach(r=>console.log('   '+r));
 }
})();
