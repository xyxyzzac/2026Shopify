const fs = require("fs");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token;
const API = "https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json";
const MAIN = "gid://shopify/OnlineStoreTheme/189067198552";
const gql = async (q, v) => {
  const r = await fetch(API, { method: "POST", headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" }, body: JSON.stringify({ query: q, variables: v || {} }) });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 500));
  return j.data;
};
const up = JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/ops-8h/home-uploads.json", "utf8"));
const url = n => (up.find(u => u.file === n) || {}).url;

const CARDS = [
  ["DIY LED Pixel Curtain Lights", "/products/diy-led-pixel-curtain-lights", "home-cat-01-960x1226.jpg"],
  ["Custom LED Car Display", "/products/christmas", "home-cat-02-960x1226.jpg"],
  ["Christmas Tree LED Lights", "/products/glowlume-lights", "home-cat-03-960x1226.jpg"],
  ["Christmas Sky Projector", "/products/merryglow-christmas-sky-projector-220307684601", "home-cat-04-960x1226.jpg"],
  ["Smart Balcony Lights", "/products/brightmas-smart-balcony-lights", "home-cat-05-960x1226.jpg"],
  ["Smart Animated Balcony Lights", "/products/glomyx-e2-84-a2-smart-animated-christmas-balcony-lights", "home-cat-06-960x1226.jpg"]
];

(async () => {
  const d = await gql(`query($id:ID!){theme(id:$id){files(filenames:["templates/index.json"]){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`, { id: MAIN });
  const node = d.theme.files.nodes[0];
  const src = node.body.content;
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/index.before.json", src);
  console.log("BEFORE size", node.size, "chars", src.length);
  const clean = src.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, "");
  const idx = JSON.parse(clean);

  const heroId = "gmx_hero_banner_a";
  const catsId = "gmx_catcards_a";
  idx.sections[heroId] = { type: "home-hero-banner", settings: {}, blocks: {}, block_order: [] };
  const blocks = {};
  const order = [];
  CARDS.forEach((c, i) => {
    const k = "cat_" + (i + 1);
    blocks[k] = { type: "cat_card", settings: { title: c[0], link: c[1], image_url: url(c[2]) } };
    order.push(k);
  });
  idx.sections[catsId] = { type: "home-catcards", settings: { heading: "Shop by category" }, blocks, block_order: order, disabled: true };

  if (idx.sections.hero_image_ML3hHK) idx.sections.hero_image_ML3hHK.disabled = true;

  const newOrder = [];
  for (const s of idx.order) {
    if (s === heroId || s === catsId) continue;
    if (s === "hero_image_ML3hHK") { newOrder.push(heroId); }
    newOrder.push(s);
    if (s === "featured_collection_carousel_ViDM6V") newOrder.push(catsId);
  }
  idx.order = newOrder;

  const out = JSON.stringify(idx, null, 2);
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/index.v2.json", out);
  console.log("AFTER chars", out.length, "order", JSON.stringify(newOrder));
  console.log("hero disabled", idx.sections.hero_image_ML3hHK && idx.sections.hero_image_ML3hHK.disabled);
  console.log("cats disabled", idx.sections[catsId].disabled);
  console.log("cards", order.length, "urls ok", order.every(k => blocks[k].settings.image_url && blocks[k].settings.image_url.startsWith("https://cdn.shopify.com/")));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
