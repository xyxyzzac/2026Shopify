const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
(async()=>{
 const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:`{product(id:"gid://shopify/Product/15521516421208"){descriptionHtml}}`})});
 const j=await r.json(); const h=j.data.product.descriptionHtml;
 const c=s=>h.split(s).length-1;
 console.log(JSON.stringify({substr3:c("3 business days"),sentence:c("3 business days after payment is confirmed"),within2:c("2 business days")}));
})();
