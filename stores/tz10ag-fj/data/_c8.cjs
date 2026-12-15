const fs=require("fs");
let raw=fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/product.1to1.current.json","utf8").replace(/^\/\*[\s\S]*?\*\/\s*/,"");
const t=JSON.parse(raw);
const g=t.sections["main-product"].blocks["group_product_rjwCiM"];
console.log("keys",Object.keys(g));
console.log("block_order",JSON.stringify(g.block_order));
for(const [k,v] of Object.entries(g.blocks||{})){
  console.log("==== ",k,v.type,"disabled="+v.disabled,"settingsKeys="+Object.keys(v.settings||{}).join(","));
  const s=v.settings||{};
  for(const [kk,vv] of Object.entries(s)){ const str=JSON.stringify(vv); console.log("  ",kk,"=>",str.length>60?str.slice(0,60)+" …("+str.length+"ch)":str); }
}
console.log("---- desc section:",JSON.stringify(t.sections["desc"]).slice(0,800));
