const fs=require("fs");
if(!process.argv.includes("--allow-mutations")){console.log("DRY");process.exit(0);}
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q,variables:v})});return await r.json();}
(async()=>{
const m=`mutation($id:ID!){themePublish(id:$id){theme{id name role updatedAt} userErrors{field message}}}`;
const r=await gql(m,{id:"gid://shopify/OnlineStoreTheme/189062381656"});
console.log("PUBLISH:",JSON.stringify(r,null,1));
const l=await gql(`query{themes(first:20){nodes{id name role}}}`);
console.log("\nROLES:");
for(const n of l.data.themes.nodes) if(/MAIN|pdp-1to1|v3/.test(n.role+n.name)) console.log(" ",n.role,n.name,n.id);
})();
