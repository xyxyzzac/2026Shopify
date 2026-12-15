const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)throw new Error("GQLERR "+JSON.stringify(j.errors).slice(0,800));return j.data;};
const TID="gid://shopify/OnlineStoreTheme/189067198552";
const PID="gid://shopify/Product/15581384867928";
(async()=>{
 // A. push correctly-named template file (suffix 1to1-cam => product.1to1-cam.json)
 const body=fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/product.1to1cam.json","utf8");
 const up=await gql(`mutation($themeId:ID!,$files:[OnlineStoreThemeFilesUpsertFileInput!]!){themeFilesUpsert(themeId:$themeId,files:$files){upsertedThemeFiles{filename size} userErrors{field message}}}`,{themeId:TID,files:[{filename:"templates/product.1to1-cam.json",body:{type:"TEXT",value:body}}]});
 console.log("PUSH 1to1-cam",JSON.stringify(up.themeFilesUpsert));
 const del=await gql(`mutation($themeId:ID!,$filenames:[String!]!){themeFilesDelete(themeId:$themeId,filenames:$filenames){deletedThemeFiles{filename} userErrors{field message}}}`,{themeId:TID,filenames:["templates/product.1to1cam.json"]});
 console.log("DEL misnamed",JSON.stringify(del.themeFilesDelete));

 // B. backup current description
 const cur=await gql(`query{product(id:"${PID}"){descriptionHtml templateSuffix}}`);
 fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/camera-desc-before-1to1.html",cur.product.descriptionHtml);
 console.log("BACKUP desc",cur.product.descriptionHtml.length,"chars | suffix",cur.product.templateSuffix);

 // C. productUpdate: description + suffix
 const html=fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/camera-desc-1to1.html","utf8");
 const pu=await gql(`mutation($product:ProductUpdateInput!){productUpdate(product:$product){product{id templateSuffix} userErrors{field message}}}`,{product:{id:PID,descriptionHtml:html,templateSuffix:"1to1-cam"}});
 console.log("UPDATE",JSON.stringify(pu.productUpdate));

 // D. variants compare 139.90
 const vq=await gql(`query{product(id:"${PID}"){variants(first:5){nodes{id title sku price compareAtPrice}}}}`);
 const vs=vq.product.variants.nodes;
 console.log("BEFORE variants",JSON.stringify(vs.map(v=>[v.title,v.price,v.compareAtPrice])));
 const vb=await gql(`mutation($productId:ID!,$variants:[ProductVariantsBulkInput!]!){productVariantsBulkUpdate(productId:$productId,variants:$variants){productVariants{id title price compareAtPrice sku inventoryQuantity} userErrors{field message}}}`,{productId:PID,variants:vs.map(v=>({id:v.id,compareAtPrice:"139.90"}))});
 console.log("COMPARE UPDATE",JSON.stringify(vb.productVariantsBulkUpdate).slice(0,900));
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
