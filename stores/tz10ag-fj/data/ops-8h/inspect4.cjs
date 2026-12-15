const fs = require("fs");
const t = fs.readFileSync("stores/tz10ag-fj/data/ops-8h/home-live.html", "utf8");
const s = t.indexOf("featured_collection_carousel_ViDM6V");
const e = t.indexOf("Christmas promotion", s);
console.log("len", e - s);
console.log(t.slice(s + 400, s + 2 ** 2 + 6000).replace(/></g, ">\n<"));
