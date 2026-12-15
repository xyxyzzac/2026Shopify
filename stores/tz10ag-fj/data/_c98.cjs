const fs=require("fs");
(async()=>{
 const ts=Date.now();
 const t=await (await fetch(`https://r.jina.ai/https://glomyx.com/products/brightmas-smart-balcony-lights?cb=${ts}`,{headers:{"X-No-Cache":"true"}})).text();
 fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/live-brightmas-clearcards.txt",t);
 const lines=t.split("\n");
 const i=lines.findIndex(l=>/Limited Quantity/.test(l));
 let imgLine=i; for(let k=i;k>=0;k--){ if(/warehouse-glomyx-a-2048/.test(lines[k])){imgLine=k;break;} }
 console.log("---- 线上渲染前 12 行 ----");
 lines.slice(imgLine,imgLine+12).forEach((l,n)=>console.log(`[${n+1}] ${l.trim().slice(0,160)}`));
 const c=(s)=>t.split(s).length-1;
 console.log(JSON.stringify({limited:c("Limited Quantity"),stock:c("Stock Overload"),storage:c("Storage Pressure"),value:c("Better Value Now"),p1:c("This batch is brand new"),p2:c("Stored inventory continues"),p3:c("Buyers receive new goods"),img:c("warehouse-glomyx-a-2048"),h2:c("Warehouse Clearance")}));
})();
