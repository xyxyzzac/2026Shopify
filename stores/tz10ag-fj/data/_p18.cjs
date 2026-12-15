const fs=require("fs");
const t=fs.readFileSync("stores/tz10ag-fj/data/home-1to1/bdzuml-html.txt","utf8");
const lines=t.split("\n");
const pats=[["<product-item",1],["theme-featured-collection-tabs",1],["--desktop-columns: 4",1],["--mobile-columns: 2",1],["shop-by",0],["categories",0],["collection-list-item",0],["featured-collection-tabs",1],["Section Footer|footer",0]];
for(const [p] of pats){
  const idx=[]; let n=0; lines.forEach((l,i)=>{ let k=0; let pos=0; while((pos=l.indexOf(p,pos))!==-1){k++;pos+=p.length;} if(k){n+=k; idx.push(i+1);} });
  console.log(JSON.stringify(p).padEnd(38),"count="+n,"lines="+(idx.slice(0,6).join(",")||"-"));
}
// find the section id lines around Christmas promotion
lines.forEach((l,i)=>{ if(l.includes("Christmas promotion")) console.log("L"+(i+1), l.trim().slice(0,180)); });
