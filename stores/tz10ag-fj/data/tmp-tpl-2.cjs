const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const q=`{theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(first:5,filenames:["templates/product.1to1.json"]){nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q})});
const j=await r.json();let s=j.data.theme.files.nodes[0].body.content;
s=s.replace(/^\s*\/\*[\s\S]*?\*\/\s*/,'');
const t=JSON.parse(s);
console.log('order',JSON.stringify(t.order));
for(const k of t.order){const sec=t.sections[k]||{};const bl=sec.blocks?Object.keys(sec.blocks):[];console.log('---',k,sec.type,'blocks='+bl.length, bl.join(','));}
})();
