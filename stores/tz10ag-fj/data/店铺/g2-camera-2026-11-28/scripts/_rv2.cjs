const fs=require("fs");
const p="stores/tz10ag-fj/data/cam-1to1/src-html.txt";
const s=fs.existsSync(p)?fs.readFileSync(p,"utf8"):"";
console.log("src-html exists",s.length);
const hits=[...s.matchAll(/[^"'\s]{0,80}comment[^"'\s]{0,80}/gi)].map(m=>m[0]);
console.log("comment refs:",hits.length);
console.log([...new Set(hits)].slice(0,40).join("\n"));
