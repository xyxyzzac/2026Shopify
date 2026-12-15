const fs=require('fs');const crypto=require('crypto');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));
const names=['templates/product.1to1-motor.json','templates/product.1to1-curtain.json','templates/product.1to1-glow.json','templates/product.1to1-xmas.json','templates/product.1to1-proj.json','templates/product.1to1.json','templates/product.1to1-cam.json'];
const q=`query($names:[String!]!){theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(first:250,filenames:$names){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
(async()=>{const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T.access_token},body:JSON.stringify({query:q,variables:{names}})});
const j=await r.json(); if(j.errors)console.log('ERR',JSON.stringify(j.errors).slice(0,400));
const nodes=(j.data&&j.data.theme&&j.data.theme.files.nodes)||[]; console.log('nodes',nodes.length);
for(const f of nodes){const s=(f.body&&f.body.content)||'';const c=x=>(s.match(x)||[]).length;let bo=[];try{bo=JSON.parse(s).order}catch(e){}
const sha=crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
console.log(f.filename,'bytes='+f.size,'chars='+s.length,'order='+bo.length,'sha='+sha,'ships='+c(/Ships within/g),'48h='+c(/48 hours/g),'3bd='+c(/(?<![0-9–-])3 business days/g),'wd='+c(/Worldwide delivery/g),'ws='+c(/Worldwide shipping/g),'r30='+c(/30-day returns/g));}
})();
