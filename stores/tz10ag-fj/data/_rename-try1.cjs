const fs=require("fs");
const token=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){
 const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":token},body:JSON.stringify({query:q,variables:v})});
 return r.json();
}
const M=`mutation($id:ID!,$name:String!){themeUpdate(input:{id:$id,name:$name}){theme{id name role} userErrors{field message}}}`;
(async()=>{
const res=await gql(M,{id:"gid://shopify/OnlineStoreTheme/188211855448",name:"ZZ-作废-c012ad631a8e543ebd09c24a47c861eb 的副本-2026-11-28"});
console.log(JSON.stringify(res,null,1));
})();
