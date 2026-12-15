const fs=require("fs");
const t=fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/preview-render-v2.txt","utf8");
console.log("=== 330..1000 ===");
console.log(t.slice(330,1000));
console.log("\n=== 2500..3100 ===");
console.log(t.slice(2500,3100));
