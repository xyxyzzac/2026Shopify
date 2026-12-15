const fs=require("fs");
const tpl=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/theme-1to1/v3-product.1to1.json","utf8"));
const g=tpl.sections["main-product"].blocks["group_product_rjwCiM"];
console.log("group keys",Object.keys(g));
console.log("group block_order",JSON.stringify(g.block_order));
const bl=g.blocks||{};
for(const [k,v] of Object.entries(bl)){
  const s=JSON.stringify(v);
  console.log(" -",k,"type="+v.type,"gmx="+/gmx/.test(s),"settingsKeys="+JSON.stringify(Object.keys(v.settings||{})));
  if(/gmx/.test(s)&&v.type==="custom_liquid"){
    fs.writeFileSync("stores/tz10ag-fj/data/theme-1to1/v3-priceline.liquid", v.settings.custom_liquid);
    console.log("   saved len", v.settings.custom_liquid.length);
  }
}
