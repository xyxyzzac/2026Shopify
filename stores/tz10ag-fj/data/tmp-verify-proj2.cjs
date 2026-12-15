const fs=require('fs'),crypto=require('crypto');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const t=await call('query($id:ID!){ theme(id:$id){ files(first:1,filenames:["templates/product.1to1-proj.json"]){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}} } }',{id:'gid://shopify/OnlineStoreTheme/189095772248'});
 const n=t.data.theme.files.nodes[0];
 const c=n.body.content;
 console.log('file size=',n.size,'contentLen=',c.length,'sha256='+crypto.createHash('sha256').update(c).digest('hex').slice(0,16));
 console.log('has priceLine:',c.includes('priceLine'),'| has bundle:',c.includes('custom_liquid_bundle'),'| show_price_variant true:',c.includes('"show_price_variant": true')||c.includes('"show_price_variant":true'));
 const m=c.match(/data-type="_product-price"[\s\S]{0,200}/); console.log('priceBlock:', m?m[0].slice(0,140):'none');
 const p=await call('query($h:String!){ productByHandle(handle:$h){ handle templateSuffix media(first:20){nodes{id}} variants(first:5){nodes{title sku price compareAtPrice inventoryQuantity}} } }',{h:'merryglow-christmas-sky-projector-220307684601'});
 const pr=p.data.productByHandle;
 console.log('=== '+pr.handle+' suffix='+pr.templateSuffix+' media='+pr.media.nodes.length);
 pr.variants.nodes.forEach(v=>console.log('  '+v.title+' | '+v.sku+' | '+v.price+'/'+v.compareAtPrice+' | '+v.inventoryQuantity));
})();
