const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));const G=T.access_token;
const q=`query{theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(filenames:["templates/product.1to1-motor.json"]){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}} p:productByHandle(handle:"essential-oil-5-pack"){title status priceRangeV2{minVariantPrice{amount currencyCode}} totalInventory variants(first:1){nodes{sku inventoryQuantity}}}}`;
(async()=>{const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q})});const j=await r.json();
const n=j.data.theme.files.nodes[0];const raw=n.body.content.replace(/^\s*\/\*[\s\S]*?\*\//,'');
try{const o=JSON.parse(raw);const bo=o.sections&&o.sections.main&&o.sections.main.block_order;console.log('size='+n.size,'block_order='+JSON.stringify(bo));}
catch(e){console.log('size='+n.size,'parseErr='+e.message);}
const p=j.data.p;console.log('oil',p&&p.title,p&&p.status,p&&p.priceRangeV2.minVariantPrice.amount,p&&p.totalInventory,p&&JSON.stringify(p.variants.nodes));
})();
