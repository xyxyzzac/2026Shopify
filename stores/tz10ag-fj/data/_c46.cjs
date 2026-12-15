const fs=require("fs");
["stores/tz10ag-fj/变更单/2026-11-28-G6-相机页1比1重建变更单.md","stores/tz10ag-fj/报告/店铺-2026-11-28-相机页1比1重建.md"].forEach(f=>{const t=fs.readFileSync(f,"utf8");console.log(f,"lines",t.split(/\n/).length,"chars",t.length);});
