const fs=require("fs");
(async()=>{
for(const [k,u] of [["brightmas","https://glomyx.com/products/brightmas-smart-balcony-lights"],["camera","https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera"]]){
 const r=await fetch("https://r.jina.ai/"+u,{headers:{"X-Return-Format":"html"}});
 const t=await r.text();
 fs.writeFileSync("stores/tz10ag-fj/data/live-"+k+"-v4.html",t);
 const idx=t.indexOf("gmx-now");
 console.log("==",k,"HTTP",r.status,"len",t.length,"gmx-now@",idx);
 if(idx>0) console.log(t.slice(Math.max(0,idx-700), idx+700).replace(/\s+/g," "));
 console.log("  preview_theme_id in html:", /preview_theme_id/.test(t), " gmx-was count:", (t.match(/gmx-was/g)||[]).length);
}
})();
