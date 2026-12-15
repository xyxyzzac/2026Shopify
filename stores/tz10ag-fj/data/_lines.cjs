const fs=require("fs");
const p="stores/tz10ag-fj/data/desc-1to1/brightmas-description-support.html";
const L=fs.readFileSync(p,"utf8").split(/\r?\n/);
L.forEach((l,i)=>{ if(/fb-support/.test(l)||/<img[^>]*cdn\.shopify/.test(l)) console.log((i+1)+": "+l.slice(0,170)); });
console.log("total lines",L.length);
