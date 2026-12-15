const fs = require("fs");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token || raw.accessToken || Object.values(raw).find(v => typeof v === "string" && v.startsWith("shpat_"));
const shop = "tz10ag-fj";
const gql = async (q, v) => {
  const r = await fetch("https://" + shop + ".myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST",
    headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, variables: v || {} })
  });
  const j = await r.json();
  if (j.errors) console.log("GQLERR", JSON.stringify(j.errors).slice(0, 400));
  return j;
};
const MAIN = "gid://shopify/OnlineStoreTheme/189067198552";
(async () => {
  const f = await gql('query($id:ID!,$fns:[String!]!){theme(id:$id){files(filenames:$fns){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}',
    { id: MAIN, fns: ["templates/product.1to1.json", "templates/index.json"] });
  const files = f.data.theme.files.nodes;
  for (const file of files) {
    const c = (file.body && file.body.content) || "";
    fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/" + file.filename.replace(/\//g, "__"), c);
    console.log("==", file.filename, "size", file.size, "chars", c.length);
  }
  const j = JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/ops-8h/templates__product.1to1.json", "utf8").replace(/^\/\*[\s\S]*?\*\/\s*/, ""));
  const main = j.sections["main-product"];
  if (main) {
    console.log("main-product block_order:", JSON.stringify(main.block_order));
    for (const [k, b] of Object.entries(main.blocks || {})) {
      if (b.type === "custom_liquid") {
        const liq = (b.settings || {}).custom_liquid || "";
        console.log("--- block", k, "type", b.type, "len", liq.length);
        const m = liq.match(/<style>[\s\S]{0,1200}/);
        console.log(m ? m[0].slice(0, 1200) : liq.slice(0, 600));
      }
    }
  }
  const ix = JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/ops-8h/templates__index.json", "utf8").replace(/^\/\*[\s\S]*?\*\/\s*/, ""));
  for (const key of ["featured_collection_carousel_ViDM6V", "17940435076320647f"]) {
    console.log("\n=== index section", key, JSON.stringify(ix.sections[key], null, 1).slice(0, 1500));
  }
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
