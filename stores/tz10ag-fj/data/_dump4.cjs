const fs=require("fs");
const tpl=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/theme-1to1/v3-product.1to1.json","utf8"));
const bl=tpl.sections["main-product"].blocks["group_product_rjwCiM"].blocks;
fs.writeFileSync("stores/tz10ag-fj/data/theme-1to1/v3-priceline.liquid", bl["custom_liquid_priceLine"].settings.liquid);
fs.writeFileSync("stores/tz10ag-fj/data/theme-1to1/v3-promobar.liquid", bl["custom_liquid_promoBar"].settings.liquid);
fs.writeFileSync("stores/tz10ag-fj/data/theme-1to1/v3-trustrows.liquid", bl["custom_liquid_trustRows"].settings.liquid);
for(const k of ["custom_liquid_priceLine","custom_liquid_promoBar","custom_liquid_trustRows"]) console.log(k, "len", bl[k].settings.liquid.length);
