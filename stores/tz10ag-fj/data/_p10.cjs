const fs=require("fs");
const h=fs.readFileSync("stores/tz10ag-fj/data/home-1to1/bdzuml-html.txt","utf8");
const n=(h.match(/<product-item/g)||[]).length;
console.log("product-item tags", n);
// grid container near first product-item
const i=h.indexOf("<product-item");
console.log("--- container before first card ---");
console.log(h.slice(i-2600,i).replace(/\s+/g," ").slice(-2000));
