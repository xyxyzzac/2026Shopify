const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q})});return await r.json();};
(async()=>{
 const j=await gql(`query{__type(name:"Mutation"){fields{name args{name type{kind name ofType{kind name ofType{kind name ofType{kind name ofType{kind name}}}}}}}}}`);
 const f=j.data.__type.fields.find(x=>x.name==="themeFilesUpsert");
 console.log("files type:",JSON.stringify(f.args[1].type));
})();
