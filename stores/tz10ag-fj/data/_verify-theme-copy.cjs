const fs=require("fs");
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q,variables:v})});return await r.json();}
(async()=>{
const r=await gql(`query($id:ID!){theme(id:$id){id name role updatedAt files(first:3, filenames:["templates/product.1to1.json","sections/desc-fullwidth.liquid"]){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`,{id:"gid://shopify/OnlineStoreTheme/189062381656"});
const th=r.data.theme;
console.log("theme:",th.id,th.name,th.role,th.updatedAt);
for(const f of th.files.nodes){
 console.log("FILE",f.filename,f.size+"B");
 const c=f.body&&f.body.content||"";
 if(f.filename.endsWith(".json")){
  const j=JSON.parse(c);
  console.log("  order:",(j.order||[]).join(","));
  console.log("  sections:",Object.keys(j.sections).join(","));
  console.log("  medias layout:",j.sections["main-product"].blocks["main-product"].settings.desktop_media_layout);
  console.log("  sticky:",j.sections["main-product"].settings.sticky_atc);
  const g=j.sections["main-product"].blocks["group_product_rjwCiM"];
  console.log("  group order:",g.block_order.join(","));
  console.log("  buy:",JSON.stringify(g.blocks["product_buy_button_9gRLMx"].settings));
  const pl=g.blocks["custom_liquid_priceLine"].settings.liquid;
  console.log("  priceLine len:",pl.length,"selector data-type:",pl.includes('[data-type="_product-price"]'),"hardcoded29:",pl.includes("€29,99"));
  console.log("  desc section type:",j.sections["desc"].type,"disabled:",j.sections["desc"].disabled);
 } else {
  console.log("  has product.description:",c.includes("product.description"),"bytes:",Buffer.byteLength(c));
 }
}
})();
