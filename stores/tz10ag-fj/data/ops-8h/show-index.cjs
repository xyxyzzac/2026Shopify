const fs = require("fs");
const raw = fs.readFileSync("stores/tz10ag-fj/data/ops-8h/templates__index.json", "utf8");
const clean = raw.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, "");
const idx = JSON.parse(clean);
const want = ["hero_image_ML3hHK", "featured_collection_carousel_ViDM6V", "icon_box_dcE8bR", "17940435076320647f"];
for (const k of want) {
  const s = idx.sections[k];
  if (!s) { console.log("=== " + k + " MISSING"); continue; }
  console.log("=== " + k + " type=" + s.type + " disabled=" + s.disabled);
  console.log("   settings=" + JSON.stringify(s.settings).slice(0, 700));
  if (s.blocks) console.log("   blocks=" + JSON.stringify(s.blocks).slice(0, 700));
}
console.log("ORDER", JSON.stringify(idx.order));
