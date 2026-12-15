const fs=require("fs");
(async()=>{
 const ts=Date.now();
 const t=`https://glomyx.com/products/brightmas-smart-balcony-lights?cb=${ts}`;
 const u=`https://image.thum.io/get/width/1440/fullpage/noanimate/${t}`;
 const r=await fetch(u); const b=Buffer.from(await r.arrayBuffer());
 fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/fullpage-v3.png",b);
 console.log("v3",r.status,r.headers.get("content-type"),b.length);
})();
