const fs=require("fs");
const p=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/policies-live.json","utf8"));
const ship=p.find(x=>x.type==="SHIPPING_POLICY"), ref=p.find(x=>x.type==="REFUND_POLICY");
function txt(h){return h.replace(/<style[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g,"\n").replace(/&amp;/g,"&").replace(/&nbsp;/g," ").split("\n").map(s=>s.trim()).filter(Boolean).join("\n");}
const s=txt(ship.body), r=txt(ref.body);
fs.writeFileSync("stores/tz10ag-fj/data/policy-shipping.txt",s);
fs.writeFileSync("stores/tz10ag-fj/data/policy-refund.txt",r);
console.log("==== SHIPPING ==== lines",s.split("\n").length);
console.log(s.slice(0,3000));
