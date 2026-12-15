const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));const G=T.access_token;
const q=`query{theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(filenames:["templates/product.1to1-motor.json"]){nodes{size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
(async()=>{const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q})});const j=await r.json();
const raw=j.data.theme.files.nodes[0].body.content.replace(/^\s*\/\*[\s\S]*?\*\//,'');const o=JSON.parse(raw);
console.log('topKeys='+Object.keys(o).join(','));
const sec=o.sections&&o.sections.main;console.log('mainKeys='+Object.keys(sec||{}).join(','));
const bo=sec.block_order||o.order;console.log('order='+JSON.stringify(bo));
const types={};for(const [k,v] of Object.entries(sec.blocks||{})){types[k]=v.type;}
console.log('types='+JSON.stringify(types));
})();
