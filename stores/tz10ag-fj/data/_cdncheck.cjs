const sup=require("./stores/tz10ag-fj/data/desc-1to1/assets/support-upload.json");
(async()=>{
 for(const [k,v] of Object.entries(sup)){
  const r=await fetch(v.cdn,{method:"GET"});
  console.log(k, r.status, r.headers.get("content-type"), r.headers.get("content-length"));
 }
})();
