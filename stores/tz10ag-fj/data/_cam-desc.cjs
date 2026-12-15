const fs=require("fs");
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q,variables:v})});return await r.json();}
(async()=>{
const r=await gql(`query($id:ID!){product(id:$id){descriptionHtml}}`,{id:"gid://shopify/Product/15581384867928"});
const h=r.data.product.descriptionHtml;
fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/camera-description.html",h);
console.log("cam desc len",h.length);
console.log(h);
})();
