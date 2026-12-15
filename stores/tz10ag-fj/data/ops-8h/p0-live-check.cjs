const fs = require("fs");
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  const targets = [
    ["brightmas", "https://glomyx.com/products/brightmas-smart-balcony-lights"],
    ["camera", "https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera"],
    ["christmas", "https://glomyx.com/products/christmas"],
  ];
  const out = [];
  for (const [name, url] of targets) {
    let res = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const r = await fetch(url + "?cb=" + Date.now(), {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          "Accept": "text/html,application/xhtml+xml",
          "Cache-Control": "no-cache",
        }
      });
      if (r.status === 200) { res = await r.text(); break; }
      console.log(name, "status", r.status, "attempt", attempt);
      await sleep(20000);
    }
    if (!res) { out.push({ name, status: "blocked" }); continue; }
    const cnt = (s) => res.split(s).length - 1;
    fs.writeFileSync(`stores/tz10ag-fj/data/ops-8h/live-${name}-p0.html`, res);
    out.push({
      name, status: 200, chars: res.length,
      variantSoldOut: cnt("Variant sold out"),
      i18nError: cnt("I18n Error"),
      addToCart: cnt("Add to cart"),
      shipLine: cnt("Ships within 3 business days"),
      freeQual: cnt("this order qualifies"),
      stickyMarker: cnt("hdt-sticky-atc"),
      priceVariant: cnt("hdt-qty-price"),
    });
  }
  console.log(JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/p0-live-check.json", JSON.stringify(out, null, 1));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
