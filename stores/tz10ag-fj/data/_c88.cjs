const fs=require("fs");
(async()=>{
 const target="https://glomyx.com/products/brightmas-smart-balcony-lights";
 for (const h of [6000, 12000]){
  const u=`https://image.thum.io/get/width/1440/crop/${h}/noanimate/${target}?cb=${Date.now()}${h}`;
  const r=await fetch(u);
  const b=Buffer.from(await r.arrayBuffer());
  const ct=r.headers.get("content-type");
  const p=`stores/tz10ag-fj/data/desc-1to1/fullpage-${h}.png`;
  fs.writeFileSync(p,b);
  console.log(h, r.status, ct, b.length, p);
 }
})();
