const fs=require("fs");
const h=fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/camera-desc-1to1.html","utf8");
const lines=h.split(/\r?\n/);
console.log("lines",lines.length,"chars",h.length);
lines.forEach((l,i)=>{ if(/<h[1-6]|<summary|<p[ >]|<img|<table|<details/i.test(l)) console.log((i+1)+": "+l.trim().slice(0,120)); });
