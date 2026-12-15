const fs = require("fs");
const t = fs.readFileSync("stores/tz10ag-fj/data/ops-8h/home-live.html", "utf8");
const i = t.indexOf("featured_collection_carousel_ViDM6V");
const seg = t.slice(i, i + 20000);
for (const pat of ["hdt-slide", "card-product", "Glomyx", "hdt-pr-style", "Christmas promotion", "hdt-section-spacing", "--section-pt", "--section-pb"]) {
  console.log(pat, (seg.match(new RegExp(pat.replace(/[-]/g, "\\-"), "g")) || []).length);
}
const j = seg.indexOf("--section-pt");
console.log("CTX", seg.slice(Math.max(0, j - 200), j + 300).replace(/\s+/g, " "));
const k = seg.indexOf("Christmas promotion");
console.log("HEADING CTX", seg.slice(Math.max(0, k - 300), k + 300).replace(/\s+/g, " "));
