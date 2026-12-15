const fs=require("fs");
(async()=>{
 const u="https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera?preview_theme_id=189067198552&cb="+Date.now();
 const r=await fetch("https://r.jina.ai/"+u,{headers:{"X-No-Cache":"true","X-Return-Format":"html"}});
 const t=await r.text();
 fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/preview.html",t);
 console.log("HTTP",r.status,"chars",t.length);
 const i=t.indexOf("gmx-price");
 console.log("— markup around gmx-price —");
 console.log(t.slice(Math.max(0,i-700), i+900));
})();
