const fs=require("fs");
if(!process.argv.includes("--allow-mutations")){console.log("DRY");process.exit(0);}
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q,variables:v})});return await r.json();}
(async()=>{
// P1 option value rename
const m1=`mutation($pid:ID!,$opt:ProductOptionUpdateInput!,$vals:[ProductOptionValueUpdateInput!]){
 productOptionUpdate(productId:$pid, option:$opt, optionValuesToUpdate:$vals){product{id options{id name optionValues{id name}} variants(first:5){nodes{id title}}} userErrors{field message code}}}`;
const r1=await gql(m1,{pid:"gid://shopify/Product/15521516421208",opt:{id:"gid://shopify/ProductOption/18004202684504",name:"size"},vals:[{id:"gid://shopify/ProductOptionValue/15331653058648",name:"2x2m (6'7\"x6'7\")"}]});
console.log("P1:",JSON.stringify(r1,null,1).slice(0,1500));
})();
