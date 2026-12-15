const fs=require("fs");
const v3=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/theme-1to1/product.1to1.v3.json","utf8"));
const mp=v3.sections["main-product"];
console.log("static block main-product:",JSON.stringify(mp.blocks["main-product"],null,1));
const g=mp.blocks["group_product_rjwCiM"];
console.log("buy button:",JSON.stringify(g.blocks["product_buy_button_9gRLMx"].settings,null,1));
console.log("promoBar len:",g.blocks["custom_liquid_promoBar"].settings.liquid.length);
console.log("trustRows len:",g.blocks["custom_liquid_trustRows"].settings.liquid.length);
console.log("variant picker:",JSON.stringify(g.blocks["product_variant_picker_RJxUVf"].settings,null,1).slice(0,400));
