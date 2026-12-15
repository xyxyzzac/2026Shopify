const fs = require("fs");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token || raw.accessToken || Object.values(raw).find(v => typeof v === "string" && v.startsWith("shpat_"));
const gql = async (q, v) => {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST",
    headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, variables: v || {} })
  });
  const j = await r.json();
  if (j.errors) console.log("GQLERR", JSON.stringify(j.errors).slice(0, 400));
  return j;
};
(async () => {
  const q = await gql('{products(first:1,query:"handle:christmas"){nodes{id title handle status descriptionHtml templateSuffix onlineStoreUrl options{name values} variants(first:10){nodes{id title price compareAtPrice sku inventoryQuantity availableForSale}} images(first:10){nodes{id url width height altText}}}}}');
  const p = q.data.products.nodes[0];
  console.log("PRODUCT", JSON.stringify({ ...p, descriptionHtml: (p.descriptionHtml || "").length + " chars" }, null, 1));
  console.log("DESC HEAD:", (p.descriptionHtml || "").slice(0, 500));
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/christmas-product.json", JSON.stringify(p, null, 1));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
