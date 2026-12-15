const fs=require("fs");
const files=[".tools/secrets/store-token-glomyx.json",".tools/secrets/store-token-eu.json"];
(async()=>{for(const f of files){try{const t=JSON.parse(fs.readFileSync(f,"utf8")).access_token;
const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:"{shop{name myshopifyDomain currencyCode}}"})});
const j=await r.json();console.log(f,JSON.stringify(j.data||j.errors).slice(0,300));}catch(e){console.log(f,"ERR",e.message);}}})();
