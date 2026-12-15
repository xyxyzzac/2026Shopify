const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)console.log("GQLERR",JSON.stringify(j.errors).slice(0,300));return j;};
(async()=>{
 const arr=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/assets/files-upload.json","utf8"));
 console.log("ids",arr.map(x=>x.id.replace(/\D/g,"")));
 const ids=arr.map(x=>x.id);
 const j=await gql(`query($ids:[ID!]!){nodes(ids:$ids){id ... on MediaImage{fileStatus image{url width height}}}}`,{ids});
 console.log(JSON.stringify(j.data,null,1).slice(0,2000));
 // also list uploads folder
 const d=await gql(`query{files(first:15,query:"filename:desc-img"){nodes{... on MediaImage{id fileStatus image{url width height}}}}}`);
 console.log("LIST",JSON.stringify(d.data,null,1).slice(0,2500));
})();
