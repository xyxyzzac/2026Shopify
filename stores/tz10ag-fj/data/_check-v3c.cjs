const fs=require("fs");
const j=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/theme-1to1/product.1to1.v3.json","utf8"));
const g=j.sections["main-product"].blocks["group_product_rjwCiM"];
const pl=g.blocks["custom_liquid_priceLine"];
console.log("keys:",Object.keys(pl),"settings keys:",Object.keys(pl.settings||{}));
const raw=(pl.settings||{}).custom_liquid||"";
console.log("len:",raw.length);
console.log(raw);
