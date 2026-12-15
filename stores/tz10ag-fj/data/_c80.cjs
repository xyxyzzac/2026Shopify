const fs=require("fs");
(async()=>{
 const out="stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1/brightmas-warehouse-clearstack-1440.png";
 const u="https://glomyx.com/products/brightmas-smart-balcony-lights?cb="+Date.now();
 const r=await fetch(`https://image.thum.io/get/width/1440/crop/1400/noanimate/${encodeURIComponent(u)}?cb=${Date.now()}`);
 const b=Buffer.from(await r.arrayBuffer());
 fs.writeFileSync(out,b);
 console.log(JSON.stringify({status:r.status,ct:r.headers.get("content-type"),bytes:b.length,path:out}));
})();
