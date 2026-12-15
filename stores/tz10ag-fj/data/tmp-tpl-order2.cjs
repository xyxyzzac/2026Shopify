const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const q=`{theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(first:4,filenames:["templates/product.1to1.json"]){nodes{body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q})});
let s=(await r.json()).data.theme.files.nodes[0].body.content;
let t; try{t=JSON.parse(s)}catch(e){t=JSON.parse(s.replace(/^\s*\/\*[\s\S]*?\*\/\s*/,''))}
const g=t.sections['main-product'].blocks['group_product_rjwCiM'];
console.log('group block_order:',JSON.stringify(g.block_order));
console.log('group type',g.type,'settings',JSON.stringify(g.settings).slice(0,200));
console.log('top section block_order',JSON.stringify(t.sections['main-product'].block_order));
})();
