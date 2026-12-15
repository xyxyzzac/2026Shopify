const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const q=`{theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(first:4,filenames:["templates/product.1to1.json"]){nodes{body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q})});
let s=(await r.json()).data.theme.files.nodes[0].body.content;
let t; try{t=JSON.parse(s)}catch(e){t=JSON.parse(s.replace(/^\s*\/\*[\s\S]*?\*\/\s*/,''))}
function walk(blocks,ind){for(const id of Object.keys(blocks||{})){const b=blocks[id];console.log(ind+'#'+id,b.type,'len',(b.settings&&b.settings.custom_liquid||'').length);walk(b.blocks,ind+'  ');}}
for(const k of t.order){const sec=t.sections[k];console.log('SECTION',k,sec.type,'order',(sec.block_order||[]).join(','));walk(sec.blocks,'  ');}
})();
