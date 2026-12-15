const fs=require("fs");
const v3=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/theme-1to1/product.1to1.v3.json","utf8"));
console.log("order:",(v3.order||[]).join(","));
for(const [k,s] of Object.entries(v3.sections)){
  console.log("--",k,"type:",s.type,"disabled:",s.disabled,"settings:",JSON.stringify(s.settings||{}).slice(0,300));
}
const g=v3.sections["main-product"].blocks["group_product_rjwCiM"];
for(const [bk,b] of Object.entries(g.blocks)){
  console.log("   block",bk,"type:",b.type,"settingsKeys:",Object.keys(b.settings||{}).join(","));
}
console.log("top blocks of main-product:",Object.keys(v3.sections["main-product"].blocks).join(","));
