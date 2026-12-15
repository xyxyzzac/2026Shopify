const fs=require("fs");
(async()=>{
 const t="https://glomyx.com/products/brightmas-smart-balcony-lights";
 for (const [name,u] of [["fullpage",`https://image.thum.io/get/width/1440/fullpage/noanimate/${t}?cb=${Date.now()}`],["crop9999",`https://image.thum.io/get/width/1440/crop/9999/noanimate/${t}?cb=${Date.now()}`]]){
  const r=await fetch(u); const b=Buffer.from(await r.arrayBuffer());
  fs.writeFileSync(`stores/tz10ag-fj/data/desc-1to1/${name}.png`,b);
  console.log(name, r.status, r.headers.get("content-type"), b.length);
 }
})();
