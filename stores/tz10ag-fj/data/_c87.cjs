const fs=require("fs");
(async()=>{
 const target="https://glomyx.com/products/brightmas-smart-balcony-lights?cb="+Date.now();
 const q=["url="+encodeURIComponent(target),"screenshot=true","meta=false","force=true",
  "viewport.width=1440","viewport.height=1200","waitForTimeout=15000",
  "screenshot.waitUntil="+encodeURIComponent("networkidle0"),
  "screenshot.element="+encodeURIComponent("#festive-balcony .fb-clear")].join("&");
 const r=await fetch("https://api.microlink.io/?"+q);
 const j=await r.json();
 const u=j?.data?.screenshot?.url;
 console.log("status",j.status,j.message||"");
 console.log("url",u);
 if(u){const b=Buffer.from(await (await fetch(u)).arrayBuffer());
  fs.writeFileSync("stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1/brightmas-warehouse-block-1440-v3.png",b);
  console.log("bytes",b.length);}
})();
