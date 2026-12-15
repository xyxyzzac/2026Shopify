const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const f=await call('query($id:ID!){ theme(id:$id){ files(first:1,filenames:["templates/product.1to1-motor.json"]){nodes{size body{... on OnlineStoreThemeFileBodyText{content}}}} } }',{id:'gid://shopify/OnlineStoreTheme/189095772248'});
 const n=f.data.theme.files.nodes[0];
 let c=n.body.content.replace(/^\s*\/\*[\s\S]*?\*\/\s*/,'');
 const j=JSON.parse(c);
 const g=j.sections['main-product'].blocks['group_product_rjwCiM'];
 console.log('size=',n.size);
 console.log('order=',JSON.stringify(g.block_order));
 console.log('picker=',JSON.stringify(g.blocks['product_variant_picker_RJxUVf'].settings).slice(0,160));
 const oil=await call('query($h:String!){ productByHandle(handle:$h){ id title status variants(first:2){nodes{sku price inventoryQuantity}} } }',{h:'essential-oil-5-pack'});
 console.log('oil=',JSON.stringify(oil.data.productByHandle));
 const m=await call('query($h:String!){ productByHandle(handle:$h){ variants(first:3){nodes{title price compareAtPrice}} } }',{h:'glomyx-motor-scent'});
 console.log('first variants=',JSON.stringify(m.data.productByHandle.variants.nodes));
})();
