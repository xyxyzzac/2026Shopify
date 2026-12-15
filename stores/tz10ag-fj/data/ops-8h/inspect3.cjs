const fs = require("fs");
const t = fs.readFileSync("stores/tz10ag-fj/data/ops-8h/home-live.html", "utf8");
const show = (pat, before = 250, after = 700) => {
  const i = t.indexOf(pat);
  console.log("=== " + pat + " @" + i);
  console.log(t.slice(Math.max(0, i - before), i + after).replace(/\s+/g, " "));
};
show("hdt-section-bg-img");
show("home-cat-01");
show("home-hero-mobile", 400, 200);
(async () => {
  const up = JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/ops-8h/home-uploads.json", "utf8"));
  for (const u of up) {
    const r = await fetch(u.url, { method: "GET" });
    console.log("CDN", u.file, r.status, r.headers.get("content-type"), r.headers.get("content-length"));
  }
})();
