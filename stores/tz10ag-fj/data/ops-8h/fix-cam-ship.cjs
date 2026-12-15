const fs = require("fs");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token;
const MAIN = "gid://shopify/OnlineStoreTheme/189067198552";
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
  const f = ["templates/product.1to1-cam.json"];
  const d = await gql("query($id:ID!,$f:[String!]!){theme(id:$id){files(filenames:$f){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}", { id: MAIN, f });
  const n = d.theme.files.nodes[0];
  const obj = JSON.parse(clean(n.body.content));
  const grp = obj.sections["main-product"].blocks["group_product_rjwCiM"];
  const p = grp.blocks["custom_liquid_priceLine"];
  const OLD = `Free shipping on orders over €29 &middot; Ships within 3 business days</div>`;
  const NEW = `Ships within 3 business days</div>`;
  const cnt = p.settings.liquid.split(OLD).length - 1;
  if (cnt !== 1) throw new Error("expected 1 got " + cnt);
  p.settings.liquid = p.settings.liquid.split(OLD).join(NEW);
  const out = JSON.stringify(obj, null, 1);
  console.log("chars", out.length, "oldLeft", (out.match(/Free shipping on orders over/g) || []).length);
  if (!apply) { console.log("DRY-RUN"); return; }
  const r1 = await gql("mutation($themeId:ID!,$files:[OnlineStoreThemeFilesUpsertFileInput!]!){themeFilesUpsert(themeId:$themeId, files:$files){userErrors{field message}}}", { themeId: MAIN, files: [{ filename: f[0], body: { type: "TEXT", value: out } }] });
  console.log("UPSERT", JSON.stringify(r1.themeFilesUpsert));
  const rb = await gql("query($id:ID!,$f:[String!]!){theme(id:$id){files(filenames:$f){nodes{size body{... on OnlineStoreThemeFileBodyText{content}}}}}}", { id: MAIN, f });
  const c2 = rb.theme.files.nodes[0].body.content;
  console.log(JSON.stringify({
    size: rb.theme.files.nodes[0].size,
    oldCombined: (c2.match(/Free shipping on orders over/g) || []).length,
    shipLine: (c2.match(/Ships within 3 business days/g) || []).length,
    freeQual: (c2.match(/this order qualifies/g) || []).length,
  }));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
