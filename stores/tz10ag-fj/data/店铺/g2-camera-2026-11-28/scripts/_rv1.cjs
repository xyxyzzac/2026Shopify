const fs=require("fs");
const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const u="https://buvoraq.com/products/buvoraq-4k-64mp-flip-screen-digital-camera-with-32gb-card-2-batteries";
 const r=await fetch("https://r.jina.ai/"+u+"?cb="+Date.now(),{headers:{"X-No-Cache":"true"}});
 const t=await r.text();
 fs.writeFileSync(dir+"jina-render.txt",t);
 console.log("status",r.status,"chars",t.length);
 const keys=["customer review","Customer Reviews","reviews","Review","star","rated","Verified","评论"];
 keys.forEach(k=>console.log(k,"=>",(t.match(new RegExp(k,"gi"))||[]).length));
 const i=t.search(/review/i);
 console.log("--- around first 'review' ---");
 console.log(t.slice(Math.max(0,i-400), i+1200));
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
