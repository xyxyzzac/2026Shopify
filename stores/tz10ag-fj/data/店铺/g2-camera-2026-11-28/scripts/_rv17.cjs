const fs=require("fs");const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
for(const f of ["chunk-comment-list.js","plugin-comment.js"]){
 const t=fs.readFileSync(dir+f,"utf8");
 console.log("=====",f);
 [...new Set([...t.matchAll(/gsv[a-z0-9.\-\/:_]*/gi)].map(m=>m[0]))].slice(0,20).forEach(x=>console.log("gsv:",x));
 const i=t.indexOf("banana")<0?-1:-1;
 ["function bn","bn=","commentSource"].forEach(k=>{const ix=t.indexOf(k);if(ix>=0)console.log("["+k+"] "+t.slice(Math.max(0,ix-200),ix+300).replace(/\s+/g," "));});
}
