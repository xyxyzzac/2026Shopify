const fs=require("fs");
["stores/tz10ag-fj/data/cam-1to1/camera-desc-1to1-v2.html","stores/tz10ag-fj/data/cam-1to1/camera-desc-1to1.html","stores/tz10ag-fj/data/desc-1to1/brightmas-desc-live-2026-11-28-0436.html"].forEach(f=>{
 const b=fs.readFileSync(f); const t=b.toString("utf8");
 console.log(f, "lines",t.split(/\n/).length,"bytes",b.length,"chars",t.length);
});
