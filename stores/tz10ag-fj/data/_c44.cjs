const fs = require("fs");

async function jina(url) {
  const r = await fetch("https://r.jina.ai/" + url, { headers: { "X-No-Cache": "true" } });
  return await r.text();
}

function count(h, s) { return h.split(s).length - 1; }

(async () => {
  const ts = Date.now();
  const camUrl = "https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera?preview_theme_id=189067198552&cb=" + ts;
  const brightUrl = "https://glomyx.com/products/brightmas-smart-balcony-lights?cb=" + ts;

  const cam = await jina(camUrl);
  const bright = await jina(brightUrl);
  fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/verify-cam-render.txt", cam);
  fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/verify-brightmas-render.txt", bright);

  const dirty = ["Regular price", "Sale price", "% OFF", "Add to Wishlist", "Add to Compare", "People Also Bought", "Recently Viewed", "I18n Error", "buvoraq", "myshopline", "Additional Information", "Unit price"];
  const camWant = ["€36,90", "€139,90", "Free shipping on orders over €29", "Worldwide shipping", "30-day returns", "Secure payments", "Availability Status", "16 spots", "Shipping & Returns", "Secure payment", "Key features", "In the box", "Customer care", "support@glomyx.com"];
  const brightWant = ["€29,99", "€159,99", "LIMITED OFFER", "Only 11 left at this price", "100s of Designs", "More than basic lights", "Hundreds of individually controlled LEDs", "Emma", "Lucas", "We ship worldwide"];

  const res = {
    camera: { url: camUrl, dirty: {}, want: {} },
    brightmas: { url: brightUrl, dirty: {}, want: {} },
  };
  dirty.forEach((s) => { res.camera.dirty[s] = count(cam, s); res.brightmas.dirty[s] = count(bright, s); });
  camWant.forEach((s) => { res.camera.want[s] = count(cam, s); });
  brightWant.forEach((s) => { res.brightmas.want[s] = count(bright, s); });

  console.log(JSON.stringify(res, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/verify-both.json", JSON.stringify(res, null, 1));
})();
