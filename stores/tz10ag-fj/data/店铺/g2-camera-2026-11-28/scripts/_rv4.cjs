const fs=require("fs");
const s=fs.readFileSync("stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/source.html","utf8");
const uniq=a=>[...new Set(a)];
const scripts=uniq([...s.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m=>m[1]));
console.log("scripts:",scripts.length);scripts.forEach(x=>console.log(" ",x));
const styles=uniq([...s.matchAll(/<link[^>]+href="([^"]+\.css[^"]*)"/g)].map(m=>m[1]));
console.log("styles:");styles.slice(0,20).forEach(x=>console.log(" ",x));
const near=s.slice(s.indexOf("isv_comment"));
console.log("--- near isv_comment ---\n"+near.slice(0,600));
