const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const t=await call('query{ themes(first:20){ nodes{ id name role } } }');
 console.log('themes='+JSON.stringify(t.data.themes.nodes.filter(x=>x.role==='MAIN'||x.id.includes('189095772248'))));
 const f=await call('query($id:ID!){ theme(id:$id){ id name role files(filenames:["templates/product.1to1-motor.json"]){ nodes{ filename size } } } }',{id:'gid://shopify/OnlineStoreTheme/189095772248'});
 console.log('copy='+JSON.stringify(f.data.theme));
 const p=await call('query{ productByHandle(handle:"glomyx-motor-scent"){ id handle templateSuffix descriptionHtml media(first:30){nodes{id}} variants(first:30){nodes{price compareAtPrice inventoryQuantity sku}} options{name values} } }');
 const pr=p.data.productByHandle;
 const d=pr.descriptionHtml||'';
 console.log('suffix='+pr.templateSuffix+' descLen='+d.length+' media='+pr.media.nodes.length+' variants='+pr.variants.nodes.length);
 console.log('h2='+(d.match(/<h2/g)||[]).length+' imgs='+(d.match(/<img/g)||[]).length+' cdn='+(d.match(/cdn\.shopify\.com/g)||[]).length+' hljssy='+(d.match(/hljssy/gi)||[]).length);
 const bad=pr.variants.nodes.filter(v=>v.price!=='29.99'||v.compareAtPrice!=='99.90'||v.inventoryQuantity!==1000);
 console.log('variantsBad='+bad.length+' '+JSON.stringify(bad.slice(0,3)));
 console.log('models='+JSON.stringify(pr.options));
})();
