const fs=require("fs");
const dir="stores/tz10ag-fj/data/home-1to1";
(async()=>{
 const r=await fetch("https://image.thum.io/get/width/1440/crop/2600/noanimate/https://bdzuml.com/?cb="+Date.now(),{headers:{"User-Agent":"Mozilla/5.0"}});
 const b=Buffer.from(await r.arrayBuffer());
 fs.writeFileSync(dir+"/bdzuml-home-1440.png",b);
 console.log("shot",r.status,b.length);
})();
