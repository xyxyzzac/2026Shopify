const fs=require('fs'),crypto=require('crypto');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const q=`{theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(first:4,filenames:["templates/product.1to1-cam.json"]){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q})});
const f=(await r.json()).data.theme.files.nodes[0]; const s=f.body.content;
const sha=crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
let t;try{t=JSON.parse(s)}catch(e){t=JSON.parse(s.replace(/^\s*\/\*[\s\S]*?\*\/\s*/,''))}
const blocks={};for(const sk of t.order){const sec=t.sections[sk];const c=(bs)=>{for(const id of Object.keys(bs||{})){blocks[id]=bs[id];c(bs[id].blocks)}};c(sec.blocks)}
console.log('size',f.size,'sha16',sha);
console.log('badge block',!!blocks['custom_liquid_returnsBadge']);
console.log('30-day total',(s.match(/30-day/g)||[]).length);
const tr=(blocks['custom_liquid_trust3']||{}).settings||{};
console.log('trust3 30day',((tr.liquid||'').match(/30-day/g)||[]).length,'48h',((tr.liquid||'').match(/48 hours/g)||[]).length);
const pl=(blocks['custom_liquid_priceLine']||{}).settings||{};
console.log('priceLine 48h',((pl.liquid||'').match(/48 hours/g)||[]).length);
})();
