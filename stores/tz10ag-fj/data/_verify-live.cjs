const fs=require("fs");
(async()=>{
 const u="https://glomyx.com/products/brightmas-smart-balcony-lights?cb="+Date.now();
 const r=await fetch("https://r.jina.ai/"+u,{headers:{"X-No-Cache":"true","Accept":"text/plain"}});
 const t=await r.text();
 fs.writeFileSync("stores/tz10ag-fj/data/live-brightmas-v6.html",t);
 const c=(s)=>((t.match(new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"g"))||[]).length);
 console.log("status",r.status,"len",t.length);
 for(const s of ["Mon – Fri","Weekend","Average response time: 2 hours","Emma","Lucas","cdn.shopify.com","myshopline"]) console.log(s,"=",c(s));
})();
