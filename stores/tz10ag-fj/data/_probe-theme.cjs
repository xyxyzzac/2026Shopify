const fs=require("fs");
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const q=`query($id:ID!){theme(id:$id){id name role files(first:50,filenames:["templates/product.1to1.json","templates/product.json","templates/index.json"]){nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
(async()=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q,variables:{id:"gid://shopify/OnlineStoreTheme/189061365848"}})});const j=await r.json();console.log(JSON.stringify(j.data||j.errors,null,1));})();
