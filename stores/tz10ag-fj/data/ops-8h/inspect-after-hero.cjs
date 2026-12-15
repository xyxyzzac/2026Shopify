const fs = require("fs");
const t = fs.readFileSync("stores/tz10ag-fj/data/ops-8h/home-live.html", "utf8");
const start = t.indexOf('<section id="shopify-section-template--27996292382808__gmx_hero_banner_a"');
const nextSec = t.indexOf("<section id=", t.indexOf("</section>", start) + 1);
console.log("hero start", start, "next section", nextSec);
console.log("--- after hero ---");
console.log(t.slice(t.indexOf("</section>", start) + 10, nextSec + 400).replace(/\s+/g, " ").slice(0, 1500));
const ids = [...t.matchAll(/<section id="shopify-section-(template--[^"]+)"/g)].map(m => m[1]);
console.log("SECTIONS", JSON.stringify(ids, null, 1));
