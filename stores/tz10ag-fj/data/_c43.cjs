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
  const PID = "gid://shopify/Product/15581384867928";
  const html = fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/camera-desc-1to1-v2.html", "utf8");

  const up = await gql(
    `mutation($product:ProductUpdateInput!){productUpdate(product:$product){product{id templateSuffix updatedAt} userErrors{field message}}}`,
    { product: { id: PID, descriptionHtml: html } }
  );
  console.log("UPDATE", JSON.stringify(up.productUpdate));

  const rb = await gql(`query{product(id:"${PID}"){descriptionHtml templateSuffix
    variants(first:10){nodes{id sku price compareAtPrice inventoryQuantity inventoryPolicy selectedOptions{name value}}}
    images(first:10){nodes{url}}}}`);
  const h = rb.product.descriptionHtml || "";
  const out = {
    suffix: rb.product.templateSuffix,
    chars: h.length,
    shipHeadingInDesc: h.includes("Shipping &amp; Returns"),
    secureInDesc: h.includes("Secure payments"),
    keyFeatures: h.includes("Key features"),
    accessoryGuide: h.includes("Color &amp; Accessory Guide"),
    care: h.includes("Need help with an order?"),
    imgs: (h.match(/<img /g) || []).length,
    myshopline: (h.match(/myshopline/g) || []).length,
    buvoraq: (h.match(/buvoraq/gi) || []).length,
    cdn: (h.match(/cdn\.shopify\.com/g) || []).length,
    variants: rb.product.variants.nodes.map((v) => ({ sku: v.sku, price: v.price, cmp: v.compareAtPrice, inv: v.inventoryQuantity, pol: v.inventoryPolicy, color: (v.selectedOptions.find((o) => o.name === "Color") || {}).value })),
    images: rb.product.images.nodes.length,
  };
  console.log(JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/readback-v2.json", JSON.stringify(out, null, 1));
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
