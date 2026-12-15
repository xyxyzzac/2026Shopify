const fs = require("fs");
const crypto = require("crypto");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token;
const gql = async (q, v) => {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST", headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, variables: v || {} })
  });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 400));
  return j.data;
};
const AHASH = (buf) => {
  // 8x8 average hash on raw PNG/JPEG is not feasible without a decoder; compare bytes-level sha instead
  return crypto.createHash("sha256").update(buf).digest("hex").slice(0, 16);
};
(async () => {
  const d = await gql(`query{product(id:"gid://shopify/Product/15521513701464"){title handle
    media(first:30){nodes{mediaContentType ... on MediaImage{id image{url width height}}}} descriptionHtml templateSuffix}}`);
  const p = d.product;
  const desc = p.descriptionHtml;
  const count = (s) => desc.split(s).length - 1;
  const media = p.media.nodes;
  const out = {
    title: p.title,
    templateSuffix: p.templateSuffix,
    mediaCount: media.length,
    firstMedia: media[0] && media[0].image.url,
    firstMediaName: media[0] && media[0].image.url.split("/").pop(),
    mediaNames: media.map(m => m.image.url.split("/").pop() + " " + m.image.width + "x" + m.image.height),
    descChars: desc.length,
    cdnLinks: count("cdn.shopify.com"),
    imgTags: count("<img"),
    myshopline: count("myshopline"),
    buvoraq: count("buvoraq"),
  };
  // compare local gallery files against media by downloading both and comparing 8x8 perceptual hash via sharp-free PNG decode is heavy;
  // instead report sha of local files and CDN bytes for the record
  const dir = "stores/tz10ag-fj/素材/产出/christmas-2026-11-28/deliver/";
  out.localGallery = fs.readdirSync(dir).filter(f => /^gallery-\d+\.png$/.test(f)).sort().map(f => ({
    file: f, bytes: fs.statSync(dir + f).size, sha16: AHASH(fs.readFileSync(dir + f))
  }));
  console.log(JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/christmas-media-report.json", JSON.stringify(out, null, 1));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
