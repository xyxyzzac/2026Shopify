const fs=require("fs");
(async()=>{
 const url="https://glomyx.com/?preview_theme_id=189064249432&cb="+Date.now();
 const j=await fetch("https://r.jina.ai/"+url,{headers:{"X-No-Cache":"true","Accept":"text/plain"}});
 const t=await j.text();
 fs.writeFileSync("stores/tz10ag-fj/data/home-1to1/preview-home-cats.md",t);
 console.log("jina status",j.status,"chars",t.length);
 for(const k of ["Christmas promotion","DIY LED Pixel Curtain Lights","Custom LED Car Display","Christmas Tree LED Lights","Christmas Sky Projector","Smart Balcony Lights","Smart Animated Christmas Balcony Lights","View more","Premium Categories","Blazers"]){
   const n=t.split(k).length-1; console.log("  ",k.padEnd(42),n);
 }
 const png=await fetch("https://image.thum.io/get/width/1440/crop/1500/noanimate/"+encodeURIComponent(url));
 const b=Buffer.from(await png.arrayBuffer());
 fs.writeFileSync("stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1/preview-home-cats-1440.png",b);
 console.log("shot",png.status,b.length,"B");
})();
