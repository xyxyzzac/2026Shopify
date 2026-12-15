(async()=>{
 const u="https://glomyx.com/products/brightmas-smart-balcony-lights?cb="+Date.now();
 const r=await fetch("https://r.jina.ai/"+u,{headers:{"X-No-Cache":"true"}});
 const t=await r.text();
 require("fs").writeFileSync("stores/tz10ag-fj/data/desc-1to1/live-brightmas-after-warehouse.txt",t);
 const h=await (await fetch(u,{headers:{"User-Agent":"Mozilla/5.0","Accept":"text/html"}})).text();
 require("fs").writeFileSync("stores/tz10ag-fj/data/desc-1to1/live-brightmas-after-warehouse.html",h);
 const c=(s,x)=>s.split(x).length-1;
 console.log(JSON.stringify({mdLen:t.length,htmlLen:h.length,inHtml:{"warehouse-glomyx-a":c(h,"warehouse-glomyx-a-2048"),"desc-img-6":c(h,"desc-img-6"),"myshopline":c(h,"myshopline")},inMd:{"warehouseA":c(t,"warehouse-glomyx-a-2048")}}));
})();
