const fs=require("fs");
const h=fs.readFileSync("stores/tz10ag-fj/data/home-1to1/bdzuml-html.txt","utf8");
const re=/<div id="shopify-section-([^"]+)" class="([^"]*)"/g; let m;
while((m=re.exec(h))) console.log(m[1].padEnd(34), "|", m[2].slice(0,80));
console.log("---- keyword hits ----");
for(const k of ["category","shop-by","collection-list","collection-list-item","categories"]){
  const c=(h.match(new RegExp(k,"gi"))||[]).length; console.log(k,c);
}
