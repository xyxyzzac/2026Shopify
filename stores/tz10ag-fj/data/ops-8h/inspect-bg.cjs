const fs = require("fs");
const t = fs.readFileSync("stores/tz10ag-fj/data/ops-8h/home-live.html", "utf8");
const ids = [...t.matchAll(/<section id="shopify-section-(template--[^"]+)"/g)].map(m => m[1]);
console.log("SECTIONS", JSON.stringify(ids, null, 1));
for (const pat of ["hdt-section-bg-img", "section_bg", "home-hero-mobile", "gmx-hero--mb", "glomyx-balcony", "hdt-has-bg-img"]) {
  console.log(pat, (t.match(new RegExp(pat, "g")) || []).length);
}
// find bg img urls
const bg = [...t.matchAll(/<div class="hdt-section-bg-img"[^>]*>([\s\S]{0,400}?)<\/div>/g)].map(m => m[1].replace(/\s+/g, " "));
console.log("BG IMAGES", bg.length, JSON.stringify(bg.slice(0, 3)));
// context around gmx-cats first card
const i = t.indexOf("gmx-cats");
console.log("CATS CTX", t.slice(i - 100, i + 700).replace(/\s+/g, " "));
