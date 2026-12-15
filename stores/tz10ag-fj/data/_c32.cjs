const fs=require("fs");
const dir="stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1/";
(async()=>{
 const base="https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera?preview_theme_id=189067198552";
 for(const [w,name] of [[1440,"camera-1to1-final-1440.png"],[390,"camera-1to1-final-390.png"]]){
  const s="https://image.thum.io/get/width/"+w+"/crop/1800/noanimate/"+base+"&cb="+Date.now();
  const r=await fetch(s);
  const b=Buffer.from(await r.arrayBuffer());
  fs.writeFileSync(dir+name,b);
  console.log("SHOT",dir+name,b.length,"B");
 }
})();
