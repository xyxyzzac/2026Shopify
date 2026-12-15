const fs = require("fs");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token;
const API = "https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json";
const MAIN = "gid://shopify/OnlineStoreTheme/189067198552";
const gql = async (q, v) => {
  const r = await fetch(API, { method: "POST", headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" }, body: JSON.stringify({ query: q, variables: v || {} }) });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 600));
  return j.data;
};
const push = async (filename, filePath) => {
  const value = fs.readFileSync(filePath, "utf8");
  const d = await gql(`mutation($themeId:ID!,$files:[OnlineStoreThemeFilesUpsertFileInput!]!){themeFilesUpsert(themeId:$themeId, files:$files){userErrors{field message}}}`,
    { themeId: MAIN, files: [{ filename, body: { type: "TEXT", value } }] });
  console.log("PUSH", filename, JSON.stringify(d.themeFilesUpsert.userErrors), value.length);
};
(async () => {
  await push("sections/home-hero-banner.liquid", "stores/tz10ag-fj/data/ops-8h/home-hero-banner.liquid");
  await push("sections/home-catcards.liquid", "stores/tz10ag-fj/data/ops-8h/home-catcards.liquid");
  await push("templates/index.json", "stores/tz10ag-fj/data/ops-8h/index.v2.json");

  const d = await gql(`query($id:ID!){theme(id:$id){files(filenames:["templates/index.json","sections/home-hero-banner.liquid","sections/home-catcards.liquid"]){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`, { id: MAIN });
  const byName = {};
  for (const n of d.theme.files.nodes) byName[n.filename] = n;
  const idx = JSON.parse(byName["templates/index.json"].body.content.replace(/^\s*\/\*[\s\S]*?\*\//, ""));
  const cats = idx.sections.gmx_catcards_a;
  const out = {
    indexSize: byName["templates/index.json"].size,
    sections: Object.keys(idx.sections).length,
    order: idx.order,
    heroBannerSection: !!idx.sections.gmx_hero_banner_a,
    oldHeroDisabled: idx.sections.hero_image_ML3hHK.disabled,
    catsDisabled: cats.disabled,
    catsBlocks: (cats.block_order || []).length,
    catsUrls: (cats.block_order || []).map(k => cats.blocks[k].settings.image_url),
    heroFileBytes: byName["sections/home-hero-banner.liquid"].size,
    catsFileBytes: byName["sections/home-catcards.liquid"].size
  };
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/home-push-readback.json", JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
