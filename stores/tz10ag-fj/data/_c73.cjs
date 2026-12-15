const fs = require("fs");
const tok = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8")).access_token;
async function gql(query, variables) {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": tok },
    body: JSON.stringify({ query, variables: variables || {} }),
  });
  const j = await r.json();
  if (j.errors) throw new Error("GQLERR " + JSON.stringify(j.errors).slice(0, 400));
  return j.data;
}
(async () => {
  const d = await gql(`query{product(id:"gid://shopify/Product/15521516421208"){templateSuffix updatedAt descriptionHtml}}`);
  const h = d.product.descriptionHtml || "";
  fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/brightmas-desc-current-0510.html", h);
  const imgs = [...h.matchAll(/<img[^>]*>/g)].map((m) => m[0]);
  console.log("chars", h.length, "| imgs", imgs.length, "| myshopline", (h.match(/myshopline/g) || []).length, "| cdn", (h.match(/cdn\.shopify\.com/g) || []).length);
  imgs.forEach((t, i) => console.log(`[${i + 1}]`, t.replace(/\s+/g, " ").slice(0, 320)));
})();
