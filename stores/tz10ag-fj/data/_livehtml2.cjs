const fs=require("fs");
(async()=>{
const ts=Date.now();
for(const [k,u] of [["brightmas","https://glomyx.com/products/brightmas-smart-balcony-lights?nocache="+ts],["camera","https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera?nocache="+ts]]){
 const r=await fetch("https://r.jina.ai/"+u,{headers:{"X-Return-Format":"html","X-No-Cache":"true"}});
 const t=await r.text();
 fs.writeFileSync("stores/tz10ag-fj/data/live-"+k+"-v5.html",t);
 const i=t.indexOf("gmx-price");
 console.log("==",k,"HTTP",r.status,"len",t.length,"gmx-price@",i);
 console.log("  old-style:", /product_price_VhBaXe/.test(t), " new-style:", /data-type="_product-price"/.test(t));
 if(i>0) console.log("  >>>", t.slice(i-120, i+520).replace(/\s+/g," "));
}
})();
