const fs=require("fs");
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q,variables:v})});return await r.json();}
(async()=>{
const q=`query{__type(name:"Mutation"){fields(includeDeprecated:false){name args{name type{name kind ofType{name kind}}} type{name}}}}`;
const r=await gql(q);
const f=r.data.__type.fields.find(x=>x.name==="themeDuplicate");
console.log("ARGS:",JSON.stringify(f.args));
const p=await gql(`query{__type(name:"ThemeDuplicatePayload"){fields{name type{name kind ofType{name}}}}}`);
console.log("PAYLOAD:",JSON.stringify(p.data.__type.fields));
})();
