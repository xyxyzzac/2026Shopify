const fs=require("fs");
const t=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/product.1to1cam.json","utf8"));
const g=t.sections["main-product"].blocks["group_product_rjwCiM"];
const d=g.blocks["custom_liquid_details"].settings.liquid;
const p=g.blocks["custom_liquid_promoBar"].settings.liquid;
const c=(s,x)=>s.split(x).length-1;
console.log("details ndash:",c(d,"&ndash;"),"| 9&ndash;13:",c(d,"9&ndash;13"),"| 5&ndash;7:",c(d,"5&ndash;7"),"| 10 business days:",c(d,"10 business days"));
console.log("promo spots:",JSON.stringify(p.match(/[^>]*spots[^<]*/g)));
console.log("promo raw:",p.replace(/\s+/g," ").slice(0,600));
