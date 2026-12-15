const fs=require("fs");
for(const f of ["stores/tz10ag-fj/data/theme-1to1/product.1to1.v3.json","stores/tz10ag-fj/data/theme-1to1/desc-fullwidth.liquid"]){
 const b=fs.readFileSync(f); const s=b.toString("utf8");
 console.log(f, b.length+"B", "{{" in {}?"":s.includes("{{")?"has-liquid":"", );
 console.log("  head:",s.slice(0,90).replace(/\n/g," "));
}
const j=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/theme-1to1/product.1to1.v3.json","utf8"));
console.log("sections:",Object.keys(j.sections).join(","),"| order:",(j.order||[]).join(","));
const g=j.sections["main-product"];
console.log("main-product blocks:",Object.keys(g.blocks).join(","));
console.log("has price block:", !!j.sections["main-product"].blocks["product_price_VhBaXe"]);
const pl=g.blocks["custom_liquid_priceLine"];
console.log("priceLine len:", pl?JSON.stringify(pl).length:0);
console.log("priceLine sample:", pl?JSON.stringify(pl).slice(0,300):"");
