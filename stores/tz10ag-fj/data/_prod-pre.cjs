const fs=require("fs");
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q,variables:v})});return await r.json();}
const Q=`query($id:ID!){product(id:$id){
 id title handle templateSuffix status
 options{id name position optionValues{id name}}
 variants(first:10){nodes{id title sku price compareAtPrice inventoryPolicy inventoryQuantity
   inventoryItem{id tracked}
   inventoryItemLocationQuantities:inventoryQuantity
 }}
}}`;
(async()=>{
for(const id of ["gid://shopify/Product/15521516421208","gid://shopify/Product/15581384867928"]){
 const r=await gql(Q,{id});
 console.log(JSON.stringify(r.data.product,null,1));
}
})();
