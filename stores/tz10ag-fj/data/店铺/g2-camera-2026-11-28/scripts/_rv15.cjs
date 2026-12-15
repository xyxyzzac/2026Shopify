const fs=require("fs");const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
const f=dir+"jina-wait-plugin.txt";
if(!fs.existsSync(f)){console.log("missing file");process.exit(0);}
const t=fs.readFileSync(f,"utf8");
console.log("chars",t.length);
["review","Review","Rating","rating","Verified","star","★","Customer","comments","Reviews"].forEach(k=>console.log(k,(t.match(new RegExp(k,"g"))||[]).length));
const i=t.search(/review/i);console.log("first review idx",i);
console.log("---- around ----\n"+t.slice(Math.max(0,i-400),i+800));
console.log("---- tail 1500 ----\n"+t.slice(-1500));
