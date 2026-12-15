const fs=require("fs");
const u=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/assets/support-upload.json","utf8"));
console.log(JSON.stringify(u,null,1).slice(0,1500));
