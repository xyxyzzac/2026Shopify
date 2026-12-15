const fs=require("fs");
const token=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){
 const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":token},body:JSON.stringify({query:q,variables:v})});
 return r.json();
}
(async()=>{
const j=await gql(`query{theme(id:"gid://shopify/OnlineStoreTheme/189062381656"){files(first:250){nodes{filename size}}}}`);
const fs_=j.data.theme.files.nodes.filter(f=>/\.css$/.test(f.filename));
fs_.sort((a,b)=>b.size-a.size);
console.log(fs_.slice(0,8).map(f=>f.filename+" "+f.size).join("\n"));
fs.writeFileSync("stores/tz10ag-fj/data/theme-css-list.json",JSON.stringify(fs_.slice(0,8),null,1));
})();
