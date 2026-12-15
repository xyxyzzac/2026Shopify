const fs=require("fs");
const body=fs.readFileSync("stores/tz10ag-fj/data/theme-1to1/v3-product.1to1.json","utf8");
console.log("len",body.length, "head", JSON.stringify(body.slice(0,120)));
let tpl; try{ tpl=JSON.parse(body); }catch(e){ console.log("parse fail", e.message); process.exit(1);}
console.log("sections", Object.keys(tpl.sections||{}));
const mp=tpl.sections["main-product"];
console.log("main-product keys", Object.keys(mp||{}));
console.log("block_order", JSON.stringify(mp&&mp.block_order));
const blocks=mp&&mp.blocks||{};
for(const [k,v] of Object.entries(blocks)){
  const s=JSON.stringify(v);
  console.log(" -",k,v.type,"settingsKeys",Object.keys(v.settings||{}),"liquid?",/gmx/.test(s));
  if(/gmx/.test(s)){ fs.writeFileSync("stores/tz10ag-fj/data/theme-1to1/v3-priceline.liquid", v.settings.custom_liquid); console.log("   saved liquid len", v.settings.custom_liquid.length); }
}
