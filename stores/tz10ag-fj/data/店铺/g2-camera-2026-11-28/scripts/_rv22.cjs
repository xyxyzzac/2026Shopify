const fs=require("fs");const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
const SRC="https://buvoraq.com/products/buvoraq-4k-64mp-flip-screen-digital-camera-with-32gb-card-2-batteries";
(async()=>{
 const q=new URLSearchParams({
  url:SRC, meta:"false",
  "viewport.width":"1440","viewport.height":"1200",
  waitForSelector:".plugin-product-comment", waitForTimeout:"8000",
  colorScheme:"light"
 });
 const r=await fetch("https://api.microlink.io/?"+q.toString(),{headers:{"User-Agent":"Mozilla/5.0"}});
 const j=await r.json();
 console.log("status",j.status, j.message||"");
 console.log(JSON.stringify(j.data||{}).slice(0,600));
 fs.writeFileSync(dir+"microlink-probe.json",JSON.stringify(j,null,1));
})().catch(e=>console.error("FAIL",e.message));
