const fs=require("fs");
const sup=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/assets/support-upload.json","utf8"));
(async()=>{
 for(const [k,v] of Object.entries(sup)){
  const r=await fetch(v.cdn);
  console.log(k, r.status, r.headers.get("content-type"), r.headers.get("content-length"));
 }
})();
