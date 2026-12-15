const fs = require("fs");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token;
const MAIN = "gid://shopify/OnlineStoreTheme/189067198552";
const FILES = ["snippets/btn-ultra.liquid", "snippets/hdt-quick-order-list-row.liquid", "snippets/product-qty-selector.liquid"];
const gql = async (q, v) => {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST", headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, variables: v || {} })
  });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 400));
  return j.data;
};
(async () => {
  const apply = process.argv.includes("--apply");
  const rb = await gql("query($id:ID!,$f:[String!]!){theme(id:$id){files(filenames:$f){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}", { id: MAIN, f: FILES });
  const report = [];
  const upserts = [];
  for (const n of rb.theme.files.nodes) {
    const c = n.body.content;
    const before = (c.match(/produc:/g) || []).length;
    fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/before-" + n.filename.replace(/\//g, "__"), c);
    const fixed = c.split("produc:").join("product:");
    const after = (fixed.match(/produc:/g) || []).length;
    const productParam = (fixed.match(/quantity\.(decrease|increase)' \| t: product:/g) || []).length;
    report.push({ filename: n.filename, sizeBefore: n.size, charsBefore: c.length, typoBefore: before, typoAfter: after, correctCalls: productParam });
    upserts.push({ filename: n.filename, body: { type: "TEXT", value: fixed } });
  }
  console.log("PLAN", JSON.stringify(report, null, 1));
  if (!apply) { console.log("DRY-RUN. pass --apply"); return; }
  const d = await gql("mutation($themeId:ID!,$files:[OnlineStoreThemeFilesUpsertFileInput!]!){themeFilesUpsert(themeId:$themeId, files:$files){userErrors{field message}}}", { themeId: MAIN, files: upserts });
  console.log("UPSERT", JSON.stringify(d.themeFilesUpsert));
  const rb2 = await gql("query($id:ID!,$f:[String!]!){theme(id:$id){files(filenames:$f){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}", { id: MAIN, f: FILES });
  const out = [];
  for (const n of rb2.theme.files.nodes) {
    const c = n.body.content;
    out.push({ filename: n.filename, size: n.size, chars: c.length, typoLeft: (c.match(/produc:/g) || []).length, correctCalls: (c.match(/quantity\.(decrease|increase)' \| t: product:/g) || []).length });
  }
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/i18n-fix-readback.json", JSON.stringify(out, null, 1));
  console.log("READBACK", JSON.stringify(out, null, 1));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
