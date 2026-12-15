const fs=require("fs");
(async()=>{
 const tries=[
  "https://image.thum.io/get/width/1440/crop/1500/noanimate/https://glomyx.com/?preview_theme_id=189064249432",
  "https://image.thum.io/get/width/1440/crop/1500/noanimate/glomyx.com/?preview_theme_id=189064249432",
  "https://api.microlink.io/?url="+encodeURIComponent("https://glomyx.com/?preview_theme_id=189064249432")+"&screenshot=true&meta=false&viewport.width=1440&viewport.height=1600&waitForTimeout=5000",
 ];
 for(const u of tries){
  try{
   const r=await fetch(u);
   const ct=r.headers.get("content-type")||"";
   const b=Buffer.from(await r.arrayBuffer());
   console.log(r.status,ct,b.length,"<-",u.slice(0,90));
   if(r.status===200&&ct.includes("image")){ fs.writeFileSync("stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1/preview-home-cats-1440.png",b); console.log("SAVED",b.length); break; }
  }catch(e){ console.log("ERR",e.message); }
 }
})();
