const fs=require("fs");
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const names=["sections/custom-liquid.liquid","blocks/_product-variant-picker.liquid"];
const q=`query($id:ID!,$names:[String!]!){theme(id:$id){files(first:50,filenames:$names){nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
(async()=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q,variables:{id:"gid://shopify/OnlineStoreTheme/189061365848",names}})});const j=await r.json();for(const n of j.data.theme.files.nodes){fs.writeFileSync("stores/tz10ag-fj/data/theme-1to1/"+n.filename.replace(/\//g,"__"),n.body.content,"utf8");console.log(n.filename,n.body.content.length);}})();
