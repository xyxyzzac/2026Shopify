const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const f=await call('query($id:ID!){ theme(id:$id){ id name role files(filenames:["templates/product.1to1-curtain.json"]){ nodes{ filename size } } } }',{id:'gid://shopify/OnlineStoreTheme/189095968856'});
 console.log('fileErr='+JSON.stringify(f.errors||null)); console.log('file='+JSON.stringify(f.data&&f.data.theme));
 const p=await call('query{ productByHandle(handle:"diy-led-pixel-curtain-lights"){ templateSuffix descriptionHtml variants(first:10){nodes{price compareAtPrice inventoryQuantity}} options{name values} } }');
 const pr=p.data.productByHandle; const d=pr.descriptionHtml||'';
 console.log('suffix='+pr.templateSuffix+' descLen='+d.length+' h2='+(d.match(/<h2/g)||[]).length+' img='+(d.match(/<img/g)||[]).length+' video='+(d.match(/<video|youtube|vimeo/g)||[]).length+' cdn='+(d.match(/cdn\.shopify\.com/g)||[]).length);
 console.log('bdzuml='+(d.match(/bdzuml/gi)||[]).length+' myshopline='+(d.match(/myshopline/g)||[]).length+' script='+(d.match(/<script/g)||[]).length);
 console.log('variants='+JSON.stringify(pr.variants.nodes.map(v=>[v.price,v.compareAtPrice,v.inventoryQuantity])));
 console.log('options='+JSON.stringify(pr.options));
})();
