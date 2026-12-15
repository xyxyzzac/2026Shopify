const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)throw new Error("GQLERR "+JSON.stringify(j.errors).slice(0,500));return j.data;};
const TID="gid://shopify/OnlineStoreTheme/189067198552";
(async()=>{
 const body=fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/product.1to1cam.json","utf8");
 const up=await gql(`mutation($themeId:ID!,$files:[OnlineStoreThemeFilesUpsertFileInput!]!){themeFilesUpsert(themeId:$themeId,files:$files){upsertedThemeFiles{filename size} userErrors{field message}}}`,{themeId:TID,files:[{filename:"templates/product.1to1-cam.json",body:{type:"TEXT",value:body}}]});
 console.log("PUSH",JSON.stringify(up.themeFilesUpsert));
 const c=await gql(`query($id:ID!){theme(id:$id){files(filenames:["templates/product.1to1-cam.json"],first:1){nodes{size body{__typename ... on OnlineStoreThemeFileBodyText{content} ... on OnlineStoreThemeFileBodyUrl{url}}}}}}`,{id:TID});
 const n=c.theme.files.nodes[0];
 const raw=n.body.content||await (await fetch(n.body.url)).text();
 const p=JSON.parse(raw.replace(/^\/\*[\s\S]*?\*\/\s*/,""));
 const g=p.sections["main-product"].blocks["group_product_rjwCiM"];
 const out={size:n.size, order:g.block_order, blocks:Object.keys(g.blocks), mainOrder:p.order,
   freeShip:g.blocks["custom_liquid_priceLine"].settings.liquid.includes("gmx-freeship"),
   trust3has3:(g.blocks["custom_liquid_trust3"].settings.liquid.match(/Worldwide shipping|30-day returns|Secure payments/g)||[]).length,
   details:g.blocks["custom_liquid_details"].settings.liquid.includes("<details"),
   detailsHasShipPolicies:g.blocks["custom_liquid_details"].settings.liquid.includes("/policies/refund-policy"),
   promoHas16:g.blocks["custom_liquid_promoBar"].settings.liquid.includes("16")};
 console.log(JSON.stringify(out,null,1));
 fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/order-readback.json",JSON.stringify(out,null,1));
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
