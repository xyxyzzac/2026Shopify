const fs = require("fs");

(async () => {
  const u = "https://glomyx.com/products/brightmas-smart-balcony-lights?cb=" + Date.now();
  const r = await fetch("https://r.jina.ai/" + u, { headers: { "X-No-Cache": "true" } });
  const t = await r.text();
  fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/verify-brightmas-after-restore.txt", t);
  const c = (s) => t.split(s).length - 1;
  console.log(JSON.stringify({
    url: u,
    within3: c("3 business days after payment is confirmed"),
    nineThirteen: c("9–13 business days"),
    tenTo17: c("10–17 business days"),
    within2: c("within 2 business days"),
    upTo7: c("up to 7 business days"),
    三句: [c("100s of Designs"), c("More than basic lights"), c("Hundreds of individually controlled LEDs")],
    报价: [c("€29,99"), c("€159,99")],
    脏: { regular: c("Regular price"), sale: c("Sale price"), wishlist: c("Add to Wishlist"), tabAdd: c("Additional Information") },
  }, null, 1));
})();
