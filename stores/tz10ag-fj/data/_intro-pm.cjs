const fs=require("fs");
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q){const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q})});return await r.json();}
(async()=>{
const r=await gql(`query{__type(name:"Mutation"){fields{name args{name type{name kind ofType{name kind}}}}}}`);
for(const n of ["productOptionUpdate","productUpdate","productVariantsBulkUpdate"]){
 const f=r.data.__type.fields.find(x=>x.name===n);
 console.log(n,"=>",JSON.stringify(f&&f.args));
}
})();
