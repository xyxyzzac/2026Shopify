const fs=require("fs");
let raw=fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/product.1to1.current.json","utf8").replace(/^\/\*[\s\S]*?\*\/\s*/,"");
const t=JSON.parse(raw);
console.log("sections order:",JSON.stringify(t.order));
const mp=t.sections["main-product"];
console.log("main-product blocks:",JSON.stringify(mp.blocks?Object.keys(mp.blocks):null));
console.log("block_order:",JSON.stringify(mp.block_order));
for(const [k,v] of Object.entries(mp.blocks||{})){
  console.log("---- BLOCK",k,"type",v.type,"disabled",v.disabled);
  const s=v.settings||{};
  for(const [kk,vv] of Object.entries(s)) console.log("   ",kk,"=",JSON.stringify(vv).slice(0,1400));
}
