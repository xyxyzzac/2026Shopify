const fs = require("fs");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token;
const MAIN = "gid://shopify/OnlineStoreTheme/189067198552";
const FILES = ["templates/product.1to1.json", "templates/product.1to1-cam.json", "templates/product.christmas.json"];
const gql = async (q, v) => {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST", headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, variables: v || {} })
  });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 400));
  return j.data;
};
const clean = (s) => s.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, "");
(async () => {
  const apply = process.argv.includes("--apply");
  const d = await gql("query($id:ID!,$f:[String!]!){theme(id:$id){files(filenames:$f){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}", { id: MAIN, f: FILES });
  const plan = [], upserts = [];
  for (const n of d.theme.files.nodes) {
    const obj = JSON.parse(clean(n.body.content));
    const grp = obj.sections["main-product"].blocks["group_product_rjwCiM"];
    const btn = Object.values(grp.blocks).find(b => b.type === "_product-buy-button");
    const before = btn.settings.show_price_variant;
    btn.settings.show_price_variant = false;
    const out = JSON.stringify(obj, null, 1);
    plan.push({ filename: n.filename, sizeBefore: n.size, valueBefore: before, valueAfter: btn.settings.show_price_variant });
    upserts.push({ filename: n.filename, body: { type: "TEXT", value: out } });
  }
  console.log("PLAN", JSON.stringify(plan, null, 1));
  if (!apply) { console.log("DRY-RUN"); return; }
  for (const u of upserts) {
    const r = await gql("mutation($themeId:ID!,$files:[OnlineStoreThemeFilesUpsertFileInput!]!){themeFilesUpsert(themeId:$themeId, files:$files){userErrors{field message}}}", { themeId: MAIN, files: [u] });
    console.log("UPSERT", u.filename, JSON.stringify(r.themeFilesUpsert));
  }
  const rb = await gql("query($id:ID!,$f:[String!]!){theme(id:$id){files(filenames:$f){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}", { id: MAIN, f: FILES });
  const res = rb.theme.files.nodes.map(n => {
    const obj = JSON.parse(clean(n.body.content));
    const grp = obj.sections["main-product"].blocks["group_product_rjwCiM"];
    const btn = Object.values(grp.blocks).find(b => b.type === "_product-buy-button");
    return { filename: n.filename, size: n.size, show_price_variant: btn.settings.show_price_variant };
  });
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/pricevariant-false-readback.json", JSON.stringify(res, null, 1));
  console.log("READBACK", JSON.stringify(res, null, 1));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
