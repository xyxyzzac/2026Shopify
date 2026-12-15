const fs=require("fs");
if(!process.argv.includes("--allow-mutations")){console.log("DRY");process.exit(0);}
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q,variables:v})});return await r.json();}
(async()=>{
const m=`mutation($id:ID!,$name:String!){themeDuplicate(id:$id, name:$name){newTheme{id name role} userErrors{field message}}}`;
const r=await gql(m,{id:"gid://shopify/OnlineStoreTheme/189061365848",name:"pdp-1to1-v3-2026-11-28"});
console.log(JSON.stringify(r,null,1));
fs.writeFileSync("stores/tz10ag-fj/data/theme-1to1/dup-result.json",JSON.stringify(r,null,1));
})();
