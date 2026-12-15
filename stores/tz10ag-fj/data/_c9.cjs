const fs=require("fs");
let raw=fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/product.1to1.current.json","utf8").replace(/^\/\*[\s\S]*?\*\/\s*/,"");
const g=JSON.parse(raw).sections["main-product"].blocks["group_product_rjwCiM"];
for(const k of ["custom_liquid_priceLine","custom_liquid_promoBar","custom_liquid_trustRows"]){
 fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/cur-"+k+".liquid", g.blocks[k].settings.liquid);
 console.log("=====",k,"("+g.blocks[k].settings.liquid.length+" ch)");
 console.log(g.blocks[k].settings.liquid);
 console.log();
}
