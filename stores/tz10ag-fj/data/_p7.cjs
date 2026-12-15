const fs=require("fs");
const h=fs.readFileSync("stores/tz10ag-fj/data/home-1to1/bdzuml-html.txt","utf8");
const seg=h.slice(430000,530000);
// anchors
const re=/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]{0,400}?)<\/a>/g; let m; let n=0;
while((m=re.exec(seg)) && n<25){
  const href=m[1]; const inner=m[2].replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim().slice(0,90);
  const img=(m[2].match(/src="([^"]+)"/)||[])[1]||"";
  console.log("A", href.slice(0,70), "|", inner, "| img:", img.slice(0,80));
  n++;
}
console.log("=== headings h2/h3 in seg ===");
const re2=/<h[23][^>]*>([\s\S]{0,120}?)<\/h[23]>/g; let k=0;
while((m=re2.exec(seg)) && k<12){ console.log("H:", m[1].replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim().slice(0,90)); k++; }
