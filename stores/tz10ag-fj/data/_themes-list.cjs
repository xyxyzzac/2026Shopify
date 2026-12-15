const fs=require("fs");
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q,variables:v})});return await r.json();}
(async()=>{
const q=`query{themes(first:20){nodes{id name role updatedAt}}}`;
console.log(JSON.stringify(await gql(q),null,1).slice(0,1600));
const intro=await gql(`query{__type(name:"Mutation"){fields{name}}}`);
const names=intro.data.__type.fields.map(f=>f.name).filter(n=>/^theme/i.test(n));
console.log("theme mutations:",names.join(", "));
})();
