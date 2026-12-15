const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
(async()=>{
 const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:'query{product(id:"gid://shopify/Product/15521516421208"){descriptionHtml}}'})});
 const a=(await r.json()).data.product.descriptionHtml;
 fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/cur.html",a);
 const i=a.indexOf('<div class="fb-clear">');
 console.log("len",a.length);
 console.log(a.slice(i, i+1170));
})();
