const fs = require("fs");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token;
const gql = async (q, v) => {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST", headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, variables: v || {} })
  });
  const j = await r.json();
  if (j.errors) console.log("ERR", JSON.stringify(j.errors).slice(0, 300));
  return j;
};
const MAIN = "gid://shopify/OnlineStoreTheme/189067198552";
(async () => {
  const r = await gql("query($id:ID!,$f:[String!]!){theme(id:$id){files(filenames:$f){nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}}}}",
    { id: MAIN, f: ["snippets/product-variant-options.liquid"] });
  const c = r.data.theme.files.nodes[0].body.content;
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/product-variant-options.liquid", c);
  const lines = c.split("\n");
  lines.forEach((l, i) => { if (/variant_sold_out|hide_sold_out|available/.test(l)) console.log((i + 1) + "| " + l.trim().slice(0, 200)); });
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
