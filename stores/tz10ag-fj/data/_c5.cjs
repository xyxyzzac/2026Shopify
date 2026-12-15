const fs=require("fs");
const t=fs.readFileSync("stores/tz10ag-fj/data/policy-refund.txt","utf8").replace(/<[^>]+>/g," ").replace(/\s+/g," ");
console.log(t.slice(2200));
