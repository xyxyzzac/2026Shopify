const fs=require("fs");
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q){const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q})});return await r.json();}
(async()=>{
const r=await gql(`query{shop{shopPolicies{id title body url type}}}`);
for(const p of r.data.shop.shopPolicies){
 const txt=p.body.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
 console.log("=== ",p.type,p.title,p.url,"len",p.body.length);
 console.log(txt.slice(0,1200));
 console.log();
}
fs.writeFileSync("stores/tz10ag-fj/data/policies-live.json",JSON.stringify(r.data.shop.shopPolicies,null,1));
})();
