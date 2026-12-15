const fs=require("fs");
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q,variables:v})});return await r.json();}
(async()=>{
for(const id of ["gid://shopify/Product/15521516421208","gid://shopify/Product/15581384867928"]){
 const r=await gql(`query($id:ID!){product(id:$id){handle variants(first:5){nodes{id title sku availableForSale inventoryQuantity compareAtPrice price}}}}`,{id});
 console.log(JSON.stringify(r.data.product));
}
})();
