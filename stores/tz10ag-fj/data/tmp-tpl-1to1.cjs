const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const q=`{theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(first:5,filenames:["templates/product.1to1.json"]){nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q})});
const j=await r.json();const s=j.data.theme.files.nodes[0].body.content;const t=JSON.parse(s);
console.log('order',JSON.stringify(t.order));
for(const k of t.order){const sec=t.sections[k];console.log('---',k,sec.type, JSON.stringify(sec.settings).slice(0,200));console.log('   blocks:',(sec.blocks?Object.keys(sec.blocks):[]).join(',')||'(none)');}
})();
