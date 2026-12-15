const fs=require("fs");
const h=fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/desc-readback.html","utf8");
const pats=["dispatched","working days","European countries","business days","return","refund","shipping","Shipping","delivery","Delivery","2–5","7–14","14 day","tracking"];
for(const p of pats){
 let i=-1, n=0;
 while((i=h.indexOf(p,i+1))!==-1){ n++; if(n<=6) console.log(p,"@",i,":",JSON.stringify(h.slice(Math.max(0,i-160),i+160))); }
 console.log("###",p,"total",n,"\n");
}
