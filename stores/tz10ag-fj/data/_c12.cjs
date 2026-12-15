const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)throw new Error("GQLERR "+JSON.stringify(j.errors).slice(0,600));return j.data;};
(async()=>{
 // 1. duplicate MAIN
 const d=await gql(`mutation($id:ID!,$name:String!){themeDuplicate(id:$id,name:$name){newTheme{id name role} userErrors{field message}}}`,{id:"gid://shopify/OnlineStoreTheme/189062381656",name:"pdp-cam-1to1-2026-11-28"});
 console.log("DUP",JSON.stringify(d.themeDuplicate));
 if(d.themeDuplicate.userErrors.length) throw new Error("dup errors");
 const newId=d.themeDuplicate.newTheme.id;
 console.log("NEW THEME",newId, d.themeDuplicate.newTheme.role);
 // 2. push template file
 const body=fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/product.1to1cam.json","utf8");
 const up=await gql(`mutation($themeId:ID!,$files:[OnlineStoreThemeFileInput!]!){themeFilesUpsert(themeId:$themeId,files:$files){upsertedThemeFiles{filename size} userErrors{field message code}}}`,{themeId:newId,files:[{filename:"templates/product.1to1cam.json",body:{type:"TEXT",value:body}}]});
 console.log("UPSERT",JSON.stringify(up.themeFilesUpsert));
 // 3. readback list files of new theme
 const rb=await gql(`query($id:ID!){theme(id:$id){id name role files(filenames:["templates/product.1to1cam.json","templates/product.1to1.json","sections/desc-fullwidth.liquid"],first:3){nodes{filename size}}}}`,{id:newId});
 console.log("READBACK",JSON.stringify(rb.theme));
 fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/theme-created.json",JSON.stringify({themeId:newId,readback:rb.theme},null,1));
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
