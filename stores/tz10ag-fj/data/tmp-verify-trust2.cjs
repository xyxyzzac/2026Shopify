const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const files=['templates/product.1to1.json','templates/product.1to1-curtain.json','templates/product.1to1-glow.json','templates/product.1to1-xmas.json','templates/product.1to1-proj.json','templates/product.1to1-motor.json','templates/product.1to1-cam.json'];
(async()=>{
const q=`query($names:[String!]!){theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(first:50,filenames:$names){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q,variables:{names:files}})});
const j=await r.json();
const out=[];
for(const f of j.data.theme.files.nodes){let s=f.body.content;let t;try{t=JSON.parse(s)}catch(e){t=JSON.parse(s.replace(/^\s*\/\*[\s\S]*?\*\/\s*/,''))}
 const blocks={};for(const sk of t.order){const sec=t.sections[sk];const c=(bs)=>{for(const id of Object.keys(bs||{})){blocks[id]=bs[id];c(bs[id].blocks)}};c(sec.blocks)}
 const tr=(blocks['custom_liquid_trustRows']||blocks['custom_liquid_trust3']||{}).settings;
 const code=(tr&&tr.liquid)||''; const badge=blocks['custom_liquid_returnsBadge']; const pl=(blocks['custom_liquid_priceLine']||{}).settings||{};
 out.push({file:f.filename,size:f.size,len:code.length,h48:(code.match(/48 hours/g)||[]).length,d30:(code.match(/30-day/g)||[]).length,badge:badge?'yes':'no',pl48:((pl.liquid||'').match(/48 hours/g)||[]).length});
}
console.table(out);
})();
