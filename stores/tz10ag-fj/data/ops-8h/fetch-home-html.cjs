const fs = require("fs");
(async () => {
  const ts = Math.floor(Date.now() / 1000);
  const url = "https://r.jina.ai/https://glomyx.com/?cb=" + ts;
  const r = await fetch(url, { headers: { "X-Return-Format": "html", "X-No-Cache": "true" } });
  const t = await r.text();
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/home-live.html", t);
  console.log("status", r.status, "chars", t.length);
  for (const pat of ["gmx-hero", "home-hero-desktop", "home-hero-mobile", "gmx-cats", "home-cat-01", "Christmas promotion", "hdt-hero-image"]) {
    const n = (t.match(new RegExp(pat, "g")) || []).length;
    console.log(pat, n);
  }
  const i = t.indexOf("gmx-hero");
  console.log("CTX", t.slice(Math.max(0, i - 300), i + 900).replace(/\s+/g, " "));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
