const fs=require("fs");
if(!process.argv.includes("--allow-mutations")){console.log("DRY");process.exit(0);}
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q,variables:v})});return await r.json();}
(async()=>{
const desc=fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/brightmas-description-full.html","utf8");
console.log("desc chars:",desc.length,"bytes:",Buffer.byteLength(desc));
const m2=`mutation($p:ProductUpdateInput!){productUpdate(product:$p){product{id handle updatedAt descriptionHtml} userErrors{field message}}}`;
const r2=await gql(m2,{p:{id:"gid://shopify/Product/15521516421208",descriptionHtml:desc}});
const pr=r2.data?r2.data.productUpdate:null;
console.log("P2 ok:",pr&&!pr.userErrors.length,"errors:",JSON.stringify(pr?pr.userErrors:r2));
if(pr&&pr.product) console.log("P2 readback descHtml len:",pr.product.descriptionHtml.length,"updatedAt:",pr.product.updatedAt);

const m3=`mutation($pid:ID!,$v:[ProductVariantsBulkInput!]!){productVariantsBulkUpdate(productId:$pid, variants:$v){productVariants{id title sku} userErrors{field message}}}`;
const r3=await gql(m3,{pid:"gid://shopify/Product/15581384867928",v:[
 {id:"gid://shopify/ProductVariant/68351697387608",inventoryItem:{sku:"GLX-CAM-BK"}},
 {id:"gid://shopify/ProductVariant/68351699779672",inventoryItem:{sku:"GLX-CAM-PK"}},
 {id:"gid://shopify/ProductVariant/68351699812440",inventoryItem:{sku:"GLX-CAM-WH"}}
]});
console.log("P3:",JSON.stringify(r3.data?r3.data.productVariantsBulkUpdate:r3,null,1));
})();
