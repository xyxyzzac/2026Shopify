const fs=require("fs");
const main=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/theme-1to1/templates__product.1to1.json","utf8"));
const v3=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/theme-1to1/product.1to1.v3.json","utf8"));
function pl(j){const g=j.sections["main-product"].blocks["group_product_rjwCiM"];return g.blocks["custom_liquid_priceLine"];}
const m=pl(main),v=pl(v3);
console.log("MAIN priceLine type:",m.type,"settings keys:",Object.keys(m.settings),"len:",(m.settings.custom_liquid||"").length);
console.log("V3   priceLine type:",v.type,"settings keys:",Object.keys(v.settings),"len:",JSON.stringify(v).length);
console.log("v3 block full:",JSON.stringify(v).slice(0,200));
