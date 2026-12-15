const fs=require("fs");
(async()=>{
 const dir="stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1/";
 const target="https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera?preview_theme_id=189067198552&cb="+Date.now();
 const api="https://api.microlink.io/?url="+encodeURIComponent(target)+"&screenshot=true&meta=false&viewport.width=1440&viewport.height=1800&waitForTimeout=5000";
 const r=await fetch(api);
 const j=await r.json();
 console.log("status",j.status, j.data&&j.data.screenshot&&j.data.screenshot.url);
 const su=j.data&&j.data.screenshot&&j.data.screenshot.url;
 if(su){const b=Buffer.from(await (await fetch(su)).arrayBuffer());const name="camera-1to1-restored-1440.png";fs.writeFileSync(dir+name,b);console.log(name,b.length,"B");}
})();
