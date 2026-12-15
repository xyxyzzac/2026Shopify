const fs = require("fs");
const tok = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8")).access_token;
async function gql(query, variables) {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": tok },
    body: JSON.stringify({ query, variables: variables || {} }),
  });
  const j = await r.json();
  if (j.errors) throw new Error("GQLERR " + JSON.stringify(j.errors).slice(0, 400));
  return j.data;
}
async function grab(handle) {
  const u = `https://glomyx.com/products/${handle}?cb=${Date.now()}`;
  const r = await fetch("https://r.jina.ai/" + u, { headers: { "X-No-Cache": "true" } });
  return { url: u, text: await r.text() };
}
(async () => {
  const d = await gql(`query{cam:product(id:"gid://shopify/Product/15581384867928"){templateSuffix}
                              bm:product(id:"gid://shopify/Product/15521516421208"){templateSuffix}}`);
  const cam = await grab("glomyx-4k-64mp-flip-screen-digital-camera");
  fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/live-camera-postpublish.txt", cam.text);
  const t = cam.text;
  const c = (s) => t.split(s).length - 1;
  const camOut = {
    url: cam.url,
    within3: c("3 business days after payment is confirmed"),
    nine13: c("9–13 business days"),
    refund10: c("10 business days"),
    five7: c("5–7 business days"),
    ban_10to17: c("10–17"),
    ban_2bd: c("2 business days"),
    ban_upto7: c("up to 7"),
    buvoraq: c("buvoraq"),
    myshopline: c("myshopline"),
    wishlist: c("Wishlist"),
    compare: c("Compare"),
    regularPrice: c("Regular price"),
    pctOff: c("% OFF"),
    i18n: c("I18n Error"),
    eur3690: c("€36,90"),
    eur13990: c("€139,90"),
    spots16: c("16 spots remaining"),
    addToCart: c("Add to cart"),
    buyItNow: c("Buy it now") + c("BUY IT NOW"),
    shipAcc: c("Shipping & Returns"),
  };
  const bm = await grab("brightmas-smart-balcony-lights");
  fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/live-brightmas-postpublish.txt", bm.text);
  const b = bm.text;
  const bc = (s) => b.split(s).length - 1;
  const bmOut = {
    suffix: d.bm.templateSuffix,
    within3: bc("3 business days after payment is confirmed"),
    nine13: bc("9–13 business days"),
    ban_10to17: bc("10–17"),
    ban_2bd: bc("2 business days"),
    ban_upto7: bc("up to 7"),
    eur2999: bc("€29,99"),
    eur15999: bc("€159,99"),
    threePhrases: [bc("100s of Designs"), bc("More than basic lights"), bc("Hundreds of individually controlled LEDs")],
    regularPrice: bc("Regular price"),
    wishlist: bc("Wishlist"),
  };
  const out = { readAt: new Date().toISOString(), cameraSuffix: d.cam.templateSuffix, camera: camOut, brightmas: bmOut };
  console.log(JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/postpublish-readback.json", JSON.stringify(out, null, 1));
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
