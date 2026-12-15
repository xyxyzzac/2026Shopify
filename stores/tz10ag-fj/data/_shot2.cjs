const fs=require("fs");
const OUT="stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1";
(async()=>{
const u="https://glomyx.com/products/brightmas-smart-balcony-lights";
const ts=Date.now();
const r=await fetch("https://image.thum.io/get/width/1440/crop/900/noanimate/"+u+"?cb="+ts,{headers:{"User-Agent":"Mozilla/5.0"}});
const b=Buffer.from(await r.arrayBuffer());
fs.writeFileSync(OUT+"/brightmas-thumio-check2.png",b);
console.log("thumio2",r.status,b.length);
try{
 const m=await fetch("https://api.microlink.io/?url="+encodeURIComponent(u+"?cb="+ts)+"&screenshot=true&meta=false&viewport.width=1440&viewport.height=900&waitForTimeout=4000");
 const j=await m.json();
 const su=j.data&&j.data.screenshot&&j.data.screenshot.url;
 console.log("microlink status", j.status, "shot", su);
 if(su){ const s=await fetch(su); fs.writeFileSync(OUT+"/brightmas-microlink-1440.png",Buffer.from(await s.arrayBuffer())); console.log("saved microlink", fs.statSync(OUT+"/brightmas-microlink-1440.png").size); }
}catch(e){ console.log("microlink ERR", e.message); }
})();
