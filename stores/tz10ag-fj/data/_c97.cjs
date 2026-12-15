const fs=require("fs");
(async()=>{
 const ts=Date.now();
 const t=`https://glomyx.com/products/brightmas-smart-balcony-lights?cb=${ts}`;
 const r=await fetch(`https://image.thum.io/get/width/1440/fullpage/noanimate/${t}`);
 const b=Buffer.from(await r.arrayBuffer());
 fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/fullpage-v5.png",b);
 console.log("v5",r.status,b.length);
})();
