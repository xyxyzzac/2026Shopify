const fs=require("fs");
const t=fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/preview.html","utf8");
const re=/text-decoration\s*:\s*line-through/g; let m,n=0;
while((m=re.exec(t))&&n<12){ n++; console.log("---@"+m.index+": "+t.slice(Math.max(0,m.index-260),m.index+120).replace(/\s+/g," ")); }
console.log("total line-through occurrences:", n);
const re2=/(^|[\s,{}])(s|del|strike)\s*[{,]/g; let k=0;
while((m=re2.exec(t))&&k<8){ k++; console.log("TAGRULE@"+m.index+": "+t.slice(Math.max(0,m.index-120),m.index+200).replace(/\s+/g," ")); }
console.log("tag rules:",k);
// check for scripts touching gmx
console.log("gmx mentions in scripts:", (t.match(/gmx-now/g)||[]).length);
