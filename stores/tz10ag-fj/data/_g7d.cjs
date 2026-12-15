const fs=require("fs");const dir="stores/tz10ag-fj/data/refund-30d/";
let b=fs.readFileSync(dir+"canonical.html","utf8");
b=b.replace("including our 30-day return and exchange window","including our 30 calendar day return and exchange window");
fs.writeFileSync(dir+"canonical.html",b);
const c=(s,n)=>s.split(n).length-1;
console.log(JSON.stringify({chars:b.length,thirtyCal:c(b,"30 calendar days"),fourteenCal:c(b,"14 calendar days"),ten:c(b,"10 business days"),fs:c(b,"5\u20137 business days"),tf:c(b,"3\u20135 business days")}));
