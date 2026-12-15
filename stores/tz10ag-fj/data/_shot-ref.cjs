const fs=require("fs");
const OUT="stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1";
(async()=>{
const u="https://glomyx.com/products/hanging-santa";
const r=await fetch("https://image.thum.io/get/width/1440/crop/900/noanimate/"+u+"?cb="+Date.now(),{headers:{"User-Agent":"Mozilla/5.0"}});
const b=Buffer.from(await r.arrayBuffer());
fs.writeFileSync(OUT+"/ref-hanging-santa-1440.png",b);
console.log("saved", r.status, b.length);
})();
