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
(async () => {
  const f = "stores/tz10ag-fj/data/ops-8h/index.v2.json";
  const idx = JSON.parse(fs.readFileSync(f, "utf8"));
  idx.sections.gmx_catcards_a.disabled = false;
  const out = JSON.stringify(idx, null, 2);
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/index.v3.json", out);
  const d = await gql(`mutation($themeId:ID!,$files:[OnlineStoreThemeFilesUpsertFileInput!]!){themeFilesUpsert(themeId:$themeId, files:$files){userErrors{field message}}}`, { themeId: MAIN, files: [{ filename: "templates/index.json", body: { type: "TEXT", value: out } }] });
  console.log("PUSH", JSON.stringify(d.themeFilesUpsert.userErrors), out.length);
  const rb = await gql(`query($id:ID!){theme(id:$id){files(filenames:["templates/index.json"]){nodes{size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`, { id: MAIN });
  const n = rb.theme.files.nodes[0];
  const back = JSON.parse(n.body.content.replace(/^\s*\/\*[\s\S]*?\*\//, ""));
  const c = back.sections.gmx_catcards_a;
  const res = { indexSize: n.size, catsDisabled: c.disabled, catsBlocks: c.block_order.length, order: back.order.slice(0, 4), heroDisabled: back.sections.hero_image_ML3hHK.disabled };
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/cats-enable-readback.json", JSON.stringify(res, null, 1));
  console.log(JSON.stringify(res));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
