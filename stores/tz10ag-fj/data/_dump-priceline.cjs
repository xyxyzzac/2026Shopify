const fs=require("fs");
const token=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){
 const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":token},body:JSON.stringify({query:q,variables:v})});
 return r.json();
}
(async()=>{
const q=`query{theme(id:"gid://shopify/OnlineStoreTheme/189062381656"){files(filenames:["templates/product.1to1.json"],first:1){nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
const j=await gql(q);
const f=j.data.theme.files.nodes[0];
let body=f.body.content.replace(/^[\s\S]*?\*\/\s*/,"");
fs.writeFileSync("stores/tz10ag-fj/data/theme-1to1/v3-product.1to1.json",body);
const tpl=JSON.parse(body);
const blk=tpl.sections["main-product"].blocks;
for(const [k,v] of Object.entries(blk)){
  if(v.type==="custom_liquid"&&/gmx-now/.test(JSON.stringify(v))){
    console.log("BLOCK",k,"settings keys",Object.keys(v.settings));
    fs.writeFileSync("stores/tz10ag-fj/data/theme-1to1/v3-priceline.liquid",v.settings.custom_liquid);
    console.log("--- current liquid (first 2500) ---");
    console.log(v.settings.custom_liquid.slice(0,2500));
  }
}
})();

