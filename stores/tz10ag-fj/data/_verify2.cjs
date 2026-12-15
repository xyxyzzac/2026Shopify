const fs=require("fs");
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q,variables:v})});return await r.json();}
const strip=(s)=>s.replace(/^\s*\/\*[\s\S]*?\*\/\s*/,"");
(async()=>{
const r=await gql(`query($id:ID!){theme(id:$id){id name role updatedAt files(first:3, filenames:["templates/product.1to1.json","sections/desc-fullwidth.liquid"]){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`,{id:"gid://shopify/OnlineStoreTheme/189062381656"});
const th=r.data.theme;
console.log("theme:",th.id,th.name,th.role,th.updatedAt);
const out={};
for(const f of th.files.nodes){
 const c=f.body.content||"";
 out[f.filename]=c;
 console.log("FILE",f.filename,f.size+"B");
 if(f.filename.endsWith(".json")){
  const j=JSON.parse(strip(c));
  const mp=j.sections["main-product"], g=mp.blocks["group_product_rjwCiM"];
  console.log("  order:",(j.order||[]).join(","),"| sections:",Object.keys(j.sections).join(","));
  console.log("  no breadcrumb/tabs/related/recently:",!["breadcrumb","tabs","related-products","recently-products"].some(k=>j.sections[k]));
  console.log("  medias layout:",mp.blocks["main-product"].settings.desktop_media_layout,"| sticky_atc:",mp.settings.sticky_atc);
  console.log("  group order:",g.block_order.join(","));
  console.log("  no price block:",!(g.blocks["product_price_VhBaXe"]));
  console.log("  buy:",JSON.stringify(g.blocks["product_buy_button_9gRLMx"].settings));
  const pl=g.blocks["custom_liquid_priceLine"].settings.liquid;
  console.log("  priceLine len:",pl.length,"| selector ok:",pl.includes('[data-type="_product-price"]'),"| hardcoded29,99:",pl.includes("€29,99 EUR"));
  console.log("  desc type:",j.sections["desc"].type);
 }
}
fs.writeFileSync("stores/tz10ag-fj/data/theme-1to1/copy-readback.json",JSON.stringify(out.filename?"":out).slice(0,0)+JSON.stringify(Object.fromEntries(Object.entries(out).map(([k,v])=>[k,v.length])),null,1));
})();
