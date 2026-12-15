const fs=require("fs");
(async()=>{
 const out="stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1/brightmas-warehouse-clearstack-1440.png";
 const target="https://glomyx.com/products/brightmas-smart-balcony-lights";
 const r1=await fetch(`https://image.thum.io/get/width/1440/crop/1400/noanimate/${target}?cb=${Date.now()}`);
 let b=Buffer.from(await r1.arrayBuffer());
 console.log("thum.io",r1.status,r1.headers.get("content-type"),b.length);
 if(!(r1.status===200&&(r1.headers.get("content-type")||"").startsWith("image"))){
   const r2=await fetch("https://api.microlink.io/?url="+encodeURIComponent(target)+"&screenshot=true&meta=false&viewport.width=1440&viewport.height=900&waitForTimeout=5000");
   const j=await r2.json();
   const u=j?.data?.screenshot?.url;
   console.log("microlink",r2.status,!!u);
   if(u){const r3=await fetch(u);b=Buffer.from(await r3.arrayBuffer());console.log("fetch img",r3.status,b.length);}
 }
 fs.writeFileSync(out,b);
 console.log(JSON.stringify({path:out,bytes:b.length}));
})();
