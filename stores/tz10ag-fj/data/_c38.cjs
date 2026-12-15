const fs=require("fs");
const src=fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/src-md.txt","utf8");
const lines=src.split(/\r?\n/);
const hits=[];
lines.forEach((l,i)=>{ if(/faq|specification|technical|question|answer|FAQ|Specs|Parameter|尺寸|参数/i.test(l)) hits.push((i+1)+": "+l.slice(0,160)); });
console.log("=== src md 里 FAQ/spec 相关行 ===");
console.log(hits.slice(0,60).join("\n"));
console.log("\n=== 总行数",lines.length,"===");
const cur=fs.existsSync("stores/tz10ag-fj/data/cam-1to1/camera-desc-1to1.html")?fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/camera-desc-1to1.html","utf8"):"";
console.log("\n=== 现描述里是否有 FAQ / 参数表 ===");
["FAQ","faq","Specification","specification","Weight","Resolution","Battery capacity","<table"].forEach(k=>console.log(k, cur.includes(k)));
const bm=fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/brightmas-description-support.html","utf8");
console.log("\n=== brightmas 描述里三句原文 ===");
[["100s of Designs",/100s of Designs/g],["More than basic lights",/More than basic lights/g],["Hundreds of individually controlled LEDs",/Hundreds of individually controlled LEDs/g]].forEach(([k,re])=>{
 const m=bm.match(re); console.log(k, m?m.length:0);
});
console.log("\n=== brightmas 描述里现有近似句（G8 改过的？）===");
["100s","designs","basic lights","individually controlled","LEDs"].forEach(k=>{
 const i=bm.indexOf(k); console.log(k, i>=0? ("@"+i+" -> "+bm.slice(Math.max(0,i-60),i+80).replace(/\s+/g," ")) : "0");
});
