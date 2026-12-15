const fs=require("fs");const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
const SRC="https://buvoraq.com/products/buvoraq-4k-64mp-flip-screen-digital-camera-with-32gb-card-2-batteries";
(async()=>{
 const u="https://image.thum.io/get/width/1440/fullpage/noanimate/"+SRC+"?cb="+Date.now();
 console.log("fetch",u.slice(0,120));
 const r=await fetch(u,{headers:{"User-Agent":"Mozilla/5.0"}});
 console.log("status",r.status,r.headers.get("content-type"));
 const b=Buffer.from(await r.arrayBuffer());
 console.log("bytes",b.length);
 fs.writeFileSync(dir+"src-fullpage-1440.png",b);
})();
