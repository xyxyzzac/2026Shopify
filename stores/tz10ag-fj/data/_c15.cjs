const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)throw new Error("GQLERR "+JSON.stringify(j.errors).slice(0,600));return j.data;};
const TID="gid://shopify/OnlineStoreTheme/189067198552";
(async()=>{
 const body=fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/product.1to1cam.json","utf8");
 const up=await gql(`mutation($themeId:ID!,$files:[OnlineStoreThemeFilesUpsertFileInput!]!){themeFilesUpsert(themeId:$themeId,files:$files){upsertedThemeFiles{filename size} userErrors{field message code}}}`,{themeId:TID,files:[{filename:"templates/product.1to1cam.json",body:{type:"TEXT",value:body}}]});
 console.log("UPSERT",JSON.stringify(up.themeFilesUpsert));
 const rb=await gql(`query($id:ID!){theme(id:$id){id name role files(filenames:["templates/product.1to1cam.json","templates/product.1to1.json","sections/desc-fullwidth.liquid"],first:3){nodes{filename size}}}}`,{id:TID});
 console.log("READBACK",JSON.stringify(rb.theme));
 // fetch back content and compare stripped
 const c=await gql(`query($id:ID!){theme(id:$id){files(filenames:["templates/product.1to1cam.json"],first:1){nodes{body{__typename ... on OnlineStoreThemeFileBodyText{content} ... on OnlineStoreThemeFileBodyUrl{url}}}}}}`,{id:TID});
 const n=c.theme.files.nodes[0];
 let raw=n.body.content||await (await fetch(n.body.url)).text();
 const parsed=JSON.parse(raw.replace(/^\/\*[\s\S]*?\*\/\s*/,""));
 const liq=parsed.sections["main-product"].blocks["group_product_rjwCiM"].blocks;
 console.log("RB order",JSON.stringify(parsed.order));
 console.log("RB priceLine chars",liq["custom_liquid_priceLine"].settings.liquid.length,"| 13990?",liq["custom_liquid_priceLine"].settings.liquid.includes("13990"),"| 14200?",liq["custom_liquid_priceLine"].settings.liquid.includes("14200"));
 console.log("RB promo",liq["custom_liquid_promoBar"].settings.liquid.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim().slice(0,200));
 console.log("RB trust",liq["custom_liquid_trustRows"].settings.liquid.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim().slice(0,260));
 fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/theme-push-readback.json",JSON.stringify({theme:TID,readback:rb.theme},null,1));
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
