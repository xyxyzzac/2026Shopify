const fs=require("fs");
const p="stores/tz10ag-fj/data/desc-1to1/brightmas-description-final.html";
const t=fs.readFileSync(p,"utf8");
const up=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/assets/files-upload.json","utf8"));
console.log(JSON.stringify(up.map(x=>({f:x.file,cdn:x.cdn})),null,1));
