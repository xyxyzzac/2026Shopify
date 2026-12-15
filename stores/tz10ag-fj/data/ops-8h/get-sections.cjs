const fs = require("fs");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token;
const MAIN = "gid://shopify/OnlineStoreTheme/189067198552";
const FILES = ["sections/home-categories.liquid", "sections/hero-image.liquid", "sections/featured-collection-carousel.liquid", "sections/collections-list.liquid", "blocks/_product-card.liquid"];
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
  const d = await gql("query($id:ID!,$f:[String!]!){theme(id:$id){files(filenames:$f){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}", { id: MAIN, f: FILES });
  for (const n of d.theme.files.nodes) {
    const c = n.body ? n.body.content : null;
    console.log("=====", n.filename, n.size, c === null ? "NOT FOUND" : c.length);
    if (!c) continue;
    fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/tpl-" + n.filename.replace(/[\/]/g, "__"), c);
  }
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
