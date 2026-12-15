const fs=require("fs");const p="stores/tz10ag-fj/变更单/2026-11-28-G7-退货窗口30天变更单.md";
let s=fs.readFileSync(p,"utf8");
s=s.replace("## 7. 补丁：页面 body 整段替换为政策页 body（CEO m01750）","## 6. 补丁：页面 body 整段替换为政策页 body（CEO m01750）");
s=s.replace("## 6. 未解决","## 7. 未解决");
fs.writeFileSync(p,s);
console.log(s.split(/\r?\n/).filter(l=>/^## /.test(l)).join("\n"));
console.log("lines",s.split(/\r?\n/).length,"bytes",Buffer.byteLength(s));
