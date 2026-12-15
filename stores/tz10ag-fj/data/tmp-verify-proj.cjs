const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const t=await call('query($id:ID!){ theme(id:$id){ files(filenames:["templates/product.1to1-proj.json"],first:1){nodes{filename size checksum body{... on OnlineStoreThemeFileBodyText{content}}}} } }',{id:'gid://shopify/OnlineStoreTheme/189095772248'});
 const n=t.data.theme.files.nodes[0];
 console.log('tpl size=',n.size,'checksum=',n.checksum.slice(0,16));
 const body=n.body.content;
 console.log('len=',body.length,'custom_liquid_bundle?',body.includes('custom_liquid_bundle'),'priceLine?',body.includes('priceLine'));
 const p=await call('query($h:String!){ productByHandle(handle:$h){ handle templateSuffix media(first:20){nodes{id}} variants(first:5){nodes{title sku price compareAtPrice inventoryQuantity}} } }',{h:'merryglow-christmas-sky-projector-220307684601'});
 const pr=p.data.productByHandle;
 console.log('=== '+pr.handle+' suffix='+pr.templateSuffix+' media='+pr.media.nodes.length);
 pr.variants.nodes.forEach(v=>console.log('  '+v.title+' | '+v.sku+' | '+v.price+'/'+v.compareAtPrice+' | '+v.inventoryQuantity));
})();
