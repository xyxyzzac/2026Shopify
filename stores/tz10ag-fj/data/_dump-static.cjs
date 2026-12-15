const fs=require("fs");
let raw=fs.readFileSync("stores/tz10ag-fj/data/theme-1to1/templates__product.1to1.json","utf8").replace(/^\/\*[\s\S]*?\*\//,"");
const j=JSON.parse(raw);
const mp=j.sections["main-product"];
console.log("static blocks",JSON.stringify(Object.keys(mp.blocks||{})));
for(const [k,v] of Object.entries(mp.blocks||{})) console.log(k,v.type,JSON.stringify(v.settings));
console.log("disabled?",JSON.stringify(mp.disabled));
