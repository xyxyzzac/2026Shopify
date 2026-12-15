const fs=require("fs");
(async()=>{
 const t="https://glomyx.com/products/brightmas-smart-balcony-lights";
 const u=`https://image.thum.io/get/width/1440/fullpage/noanimate/${t}?cb=${Date.now()}`;
 const r=await fetch(u); const b=Buffer.from(await r.arrayBuffer());
 fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/fullpage-v2.png",b);
 console.log("fullpage",r.status,b.length);
})();
