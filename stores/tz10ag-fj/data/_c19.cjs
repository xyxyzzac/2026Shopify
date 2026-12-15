const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
(async()=>{
 const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:`query{product(id:"gid://shopify/Product/15581384867928"){id title templateSuffix descriptionHtml variants(first:5){nodes{id title sku price compareAtPrice inventoryQuantity inventoryPolicy availableForSale}}}}`})});
 console.log("HTTP",r.status);
 const txt=await r.text();
 console.log(txt.slice(0,1200));
})();
