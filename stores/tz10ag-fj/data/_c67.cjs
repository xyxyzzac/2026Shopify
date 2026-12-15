const fs = require("fs");
(async () => {
  const cam = fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/live-camera-postpublish.txt", "utf8");
  const bm = fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/live-brightmas-postpublish.txt", "utf8");
  const c = (t, s) => t.split(s).length - 1;
  console.log(JSON.stringify({
    camera: {
      addToWishlist: c(cam, "Add to Wishlist"),
      addToCompare: c(cam, "Add to Compare"),
      additionalInformation: c(cam, "Additional Information"),
      i18nError: c(cam, "I18n Error"),
      plainWishlist: c(cam, "Wishlist"),
      plainCompare: c(cam, "Compare"),
    },
    brightmasSameSiteUi: { plainWishlist: c(bm, "Wishlist"), plainCompare: c(bm, "Compare"), addToWishlist: c(bm, "Add to Wishlist") },
    note: "plain Wishlist/Compare 出现在全站头部导航与 Compare 抽屉（search/?view=compare），两个品都有，与本次发布无关",
  }, null, 1));

  const ts = Math.floor(Date.now() / 1000);
  const target = "https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera?cb=" + ts;
  const api = "https://api.microlink.io/?url=" + encodeURIComponent(target) + "&screenshot=true&meta=false&viewport.width=1440&viewport.height=2400&waitForTimeout=6000";
  const r = await fetch(api);
  const j = await r.json();
  const su = j.data && j.data.screenshot && j.data.screenshot.url;
  if (!su) { console.log("SHOT_FAIL", JSON.stringify(j).slice(0, 300)); return; }
  const buf = Buffer.from(await (await fetch(su)).arrayBuffer());
  const p = "stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1/camera-live-1440.png";
  fs.writeFileSync(p, buf);
  console.log("SHOT", p, buf.length, "B");
})();
