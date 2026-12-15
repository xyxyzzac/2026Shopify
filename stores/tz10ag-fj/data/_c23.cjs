const fs=require("fs");
const dir="stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1/";
(async()=>{
 const u="https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera?preview_theme_id=189067198552";
 for(const w of [1440]){
  const s="https://image.thum.io/get/width/"+w+"/crop/1800/noanimate/"+u+"?cb="+Date.now();
  const r=await fetch(s);
  const b=Buffer.from(await r.arrayBuffer());
  const f=dir+"camera-1to1-preview-"+w+".png";
  fs.writeFileSync(f,b);
  console.log("SHOT",f,b.length,"B",r.headers.get("content-type"));
 }
})();
