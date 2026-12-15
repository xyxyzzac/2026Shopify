const fs=require("fs");
(async()=>{
 const dir="stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1/";
 const ts=Math.floor(Date.now()/1000);
 for(const [name,url,bust] of [
   ["camera-1to1-restored-1440.png","https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera?preview_theme_id=189067198552&cb="+ts,"?cb="+ts],
   ["camera-1to1-restored-1440-b.png","https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera?preview_theme_id=189067198552&cb="+(ts+7),"?cb="+(ts+7)]
 ]){
  const enc=encodeURIComponent(url);
  const r=await fetch("https://image.thum.io/get/width/1440/crop/1800/noanimate/"+enc,{redirect:"follow"});
  if(!r.ok){console.log(name,"HTTP",r.status);continue;}
  const b=Buffer.from(await r.arrayBuffer());
  fs.writeFileSync(dir+name,b);
  console.log(name,b.length,"B",r.headers.get("content-type"));
 }
})();
