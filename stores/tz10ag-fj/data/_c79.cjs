const fs=require("fs");
(async()=>{
 const u="https://glomyx.com/products/brightmas-smart-balcony-lights?cb="+Date.now();
 const r=await fetch("https://r.jina.ai/"+u,{headers:{"X-No-Cache":"true"}});
 const t=await r.text();
 fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/live-brightmas-clearstack.txt",t);
 const lines=t.split("\n");
 const i=lines.findIndex(l=>/Limited Quantity/.test(l));
 console.log("Limited Quantity 行号:",i);
 // 往前找图行（markdown 里图片是 ![...](...)）
 let imgLine=-1;
 for(let k=i;k>=0;k--){ if(/!\[|Image:/.test(lines[k])){imgLine=k;break;} }
 console.log("图行号:",imgLine);
 console.log("---- 渲染顺序（图 → 正文）前 12 行 ----");
 const from=Math.max(0,imgLine>0?imgLine:i-3);
 lines.slice(from,from+12).forEach((l,n)=>console.log(`[${n+1}] ${l.slice(0,200)}`));
 const c=(s)=>t.split(s).length-1;
 console.log(JSON.stringify({mdLen:t.length,limitedQty:c("Limited Quantity"),warehouseH2:c("Warehouse Clearance"),p1:c("This batch is brand new"),p2:c("Stored inventory continues"),p3:c("Buyers receive new goods")}));
})();
