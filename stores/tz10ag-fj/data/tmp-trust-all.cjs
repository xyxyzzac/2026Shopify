const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const files=['templates/product.1to1.json','templates/product.1to1-curtain.json','templates/product.1to1-glow.json','templates/product.1to1-xmas.json','templates/product.1to1-proj.json','templates/product.1to1-motor.json','templates/product.1to1-cam.json'];
const q=`query($names:[String!]!){theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(first:50,filenames:$names){nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q,variables:{names:files}})});
const j=await r.json();
for(const f of j.data.theme.files.nodes){let s=f.body.content;let t;try{t=JSON.parse(s)}catch(e){t=JSON.parse(s.replace(/^\s*\/\*[\s\S]*?\*\/\s*/,''))}
 const blocks={};
 for(const sk of t.order){const sec=t.sections[sk];const collect=(bs)=>{for(const id of Object.keys(bs||{})){blocks[id]=bs[id];collect(bs[id].blocks)}};collect(sec.blocks)}
 const tr=blocks['custom_liquid_trustRows'];const code=(tr&&tr.settings&&tr.settings.liquid)||'';
 console.log('==',f.filename,'trustRows len',code.length,'48h',(code.match(/48 hours/g)||[]).length,'30day',(code.match(/30-day/g)||[]).length,'worldwide',(code.match(/Worldwide/g)||[]).length);
}})();
