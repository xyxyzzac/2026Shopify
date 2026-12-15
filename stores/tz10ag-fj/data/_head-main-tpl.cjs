const fs=require("fs");
const s=fs.readFileSync("stores/tz10ag-fj/data/theme-1to1/templates__product.1to1.json","utf8");
console.log("len",s.length);
console.log(s.slice(0,400));
