const fs = require("fs");
(async () => {
  const targets = [
    ["brightmas", "https://glomyx.com/products/brightmas-smart-balcony-lights"],
    ["camera", "https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera"],
    ["christmas", "https://glomyx.com/products/christmas"],
  ];
  const out = [];
  for (const [name, url] of targets) {
    const u = "https://r.jina.ai/" + url + "?cb=" + Date.now();
    const r = await fetch(u, { headers: { "X-No-Cache": "true", "X-Return-Format": "markdown" } });
    const t = await r.text();
    fs.writeFileSync(`stores/tz10ag-fj/data/ops-8h/jina-${name}-p0.md`, t);
    const cnt = (s) => t.split(s).length - 1;
    out.push({
      name, status: r.status, chars: t.length,
      variantSoldOut: cnt("Variant sold out"),
      i18nError: cnt("I18n Error"),
      addToCart: cnt("Add to cart"),
      shipLine: cnt("Ships within 3 business days"),
      freeQual: cnt("this order qualifies"),
      priceEuro: cnt("€"),
    });
  }
  console.log(JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/p0-jina-check.json", JSON.stringify(out, null, 1));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
