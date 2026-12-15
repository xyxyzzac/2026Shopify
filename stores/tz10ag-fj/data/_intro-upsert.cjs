const fs=require("fs");
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q){const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q})});return await r.json();}
(async()=>{
for(const n of ["OnlineStoreThemeFilesUpsertFileInput","OnlineStoreThemeFileBodyInput","OnlineStoreThemeFileBodyInputType"]){
  const r=await gql(`query{__type(name:"${n}"){name kind inputFields{name type{name kind ofType{name kind}}} enumValues{name}}}`);
  console.log(n,JSON.stringify(r.data.__type));
}
})();
