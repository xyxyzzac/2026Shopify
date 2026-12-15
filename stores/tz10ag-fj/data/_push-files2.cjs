const fs=require("fs");
if(!process.argv.includes("--allow-mutations")){console.log("DRY");process.exit(0);}
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const THEME="gid://shopify/OnlineStoreTheme/189062381656";
async function gql(q,v){const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q,variables:v})});return await r.json();}
(async()=>{
const m=`mutation($themeId:ID!,$files:[OnlineStoreThemeFilesUpsertFileInput!]!){themeFilesUpsert(themeId:$themeId, files:$files){upsertedThemeFiles{filename size} userErrors{filename message}}}`;
let r=await gql(m,{themeId:THEME,files:[{filename:"sections/desc-fullwidth.liquid",body:{type:"TEXT",value:fs.readFileSync("stores/tz10ag-fj/data/theme-1to1/desc-fullwidth.liquid","utf8")}}]});
console.log("STEP1 section:",JSON.stringify(r.data.themeFilesUpsert));
r=await gql(m,{themeId:THEME,files:[{filename:"templates/product.1to1.json",body:{type:"TEXT",value:fs.readFileSync("stores/tz10ag-fj/data/theme-1to1/product.1to1.v3.json","utf8")}}]});
console.log("STEP2 template:",JSON.stringify(r.data.themeFilesUpsert));
fs.writeFileSync("stores/tz10ag-fj/data/theme-1to1/push-result.json",JSON.stringify(r,null,1));
})();
