const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const f=await call('query($id:ID!){ theme(id:$id){ files(first:2,filenames:["templates/product.1to1-motor.json","snippets/product-variant-options.liquid"]){nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}} } }',{id:'gid://shopify/OnlineStoreTheme/189095772248'});
 const nodes=f.data.theme.files.nodes;
 const c=nodes.find(n=>n.filename.includes('1to1-motor')).body.content.replace(/^\s*\/\*[\s\S]*?\*\/\s*/,'');
 const j=JSON.parse(c);
 const pl=j.sections['main-product'].blocks['group_product_rjwCiM'].blocks['custom_liquid_priceLine'].settings.liquid;
 console.log('--- priceLine liquid ---'); console.log(pl);
})();
