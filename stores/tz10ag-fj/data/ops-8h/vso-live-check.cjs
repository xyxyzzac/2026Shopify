const fs = require("fs");
(async () => {
  const targets = [
    ["brightmas", "https://glomyx.com/products/brightmas-smart-balcony-lights"],
    ["camera", "https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera"],
    ["christmas", "https://glomyx.com/products/christmas"],
  ];
  const out = [];
  for (const [name, url] of targets) {
    const u = url + "?cb=" + Date.now();
    const r = await fetch(u, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36", "Cache-Control": "no-cache" } });
    const html = await r.text();
    const cnt = (s) => html.split(s).length - 1;
    const o = {
      name, status: r.status, chars: html.length,
      variantSoldOut: cnt("Variant sold out"),
      soldOutAny: cnt("sold out"),
      srOnly: cnt('class="sr-only"'),
      isUnavailable: cnt("is-unavailable"),
    };
    fs.writeFileSync(`stores/tz10ag-fj/data/ops-8h/live-${name}-after-vso.html`, html);
    out.push(o);
  }
  console.log(JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/vso-live-check.json", JSON.stringify(out, null, 1));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
