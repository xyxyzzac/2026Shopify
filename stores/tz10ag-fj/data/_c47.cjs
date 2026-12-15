const fs = require("fs");
const tok = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8")).access_token;

async function gql(query, variables) {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": tok },
    body: JSON.stringify({ query, variables: variables || {} }),
  });
  const j = await r.json();
  if (j.errors) throw new Error("GQLERR " + JSON.stringify(j.errors).slice(0, 500));
  return j.data;
}

(async () => {
  const d = await gql(`query{product(id:"gid://shopify/Product/15581384867928"){title handle templateSuffix updatedAt createdAt descriptionHtml
    variants(first:5){nodes{sku price compareAtPrice inventoryQuantity}} images(first:6){nodes{url}}}}`);
  const p = d.product;
  const h = p.descriptionHtml || "";
  console.log(JSON.stringify({
    title: p.title,
    handle: p.handle,
    templateSuffix: p.templateSuffix,
    updatedAt: p.updatedAt,
    createdAt: p.createdAt,
    descChars: h.length,
    descHasShipSection: h.includes("Shipping &amp; Returns"),
    descHasKeyFeatures: h.includes("Key features"),
    variants: p.variants.nodes,
    images: p.images.nodes.length,
  }, null, 1));
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
