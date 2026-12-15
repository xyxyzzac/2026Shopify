const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));const G=T.access_token;
const q=`query{theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(filenames:["templates/product.1to1-motor.json"]){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
const p=`query{productByHandle(handle:"glomyx-motor-scent"){options{name values position} variants(first:50){nodes{sku price compareAtPrice inventoryQuantity selectedOptions{name value} image{id}}}}}`;
(async()=>{
 for(const [name,query] of [['TPL',q],['PROD',p]]){
  const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query})});
  const j=await r.json();
  if(name==='TPL'){const n=j.data.theme.files.nodes[0];const c=n.body.content;const m=(re)=>(c.match(re)||[]).length;
   console.log('TPL size='+n.size,'select='+m(/<select/g),'option='+m(/<option/g),'gmx-model-select='+m(/gmx-model-select/g),'Best value='+m(/Best value/g),'29.99='+m(/€29\.99/g),'41.99='+m(/€41\.99/g),'53.98='+m(/€53\.98/g),'59.98='+m(/€59\.98/g),'89.97='+m(/€89\.97/g),'oldLabel='+m(/gmx-vp-label/g));}
  else {const pr=j.data.productByHandle;console.log('OPTIONS',JSON.stringify(pr.options.map(o=>[o.name,o.values.length,o.position])));
   const v=pr.variants.nodes;console.log('variants='+v.length,'withImage='+v.filter(x=>x.image).length,'first='+JSON.stringify(v[0].selectedOptions));
   console.log('priceSet',[...new Set(v.map(x=>x.price+'/'+(x.compareAtPrice||'-')))].join(' '));}
 }
})();
