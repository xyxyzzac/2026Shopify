const fs=require("fs");
const dir="stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1/";
(async()=>{
 const u="https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera?preview_theme_id=189067198552";
 for(let k=0;k<2;k++){
  const s="https://image.thum.io/get/width/1440/crop/1800/noanimate/"+u+"&cb="+Date.now()+k;
  const r=await fetch(s);
  const b=Buffer.from(await r.arrayBuffer());
  const f=dir+"camera-1to1-preview-1440-retry"+k+".png";
  fs.writeFileSync(f,b);
  console.log("SHOT",f,b.length,"B");
 }
})();
