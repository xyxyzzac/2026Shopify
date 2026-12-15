const fs=require("fs");
const t=fs.readFileSync("stores/tz10ag-fj/data/home-1to1/bdzuml-md.txt","utf8");
console.log(t.slice(0,3200));
