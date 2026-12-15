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
  const d = await gql(`query{product(id:"gid://shopify/Product/15521516421208"){title templateSuffix descriptionHtml updatedAt}}`);
  const h = d.product.descriptionHtml || "";
  fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/brightmas-desc-live-2026-11-28-0436.html", h);
  console.log("brightmas chars", h.length, "suffix", d.product.templateSuffix, "updatedAt", d.product.updatedAt);
  const needles = [
    "100s of Designs",
    "More than basic lights",
    "Hundreds of individually controlled LEDs",
    "100+ designs",
    "basic string lights",
    "hundreds of micro",
  ];
  needles.forEach((s) => console.log("  ", JSON.stringify(s), "->", h.split(s).length - 1));

  const src = fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/src-md.txt", "utf8").split(/\r?\n/);
  console.log("\n=== 源页标题行 ===");
  src.forEach((l, i) => {
    const t = l.trim();
    if (/^#{1,4} /.test(t) || /^\*\*[^*]{3,70}\*\*$/.test(t)) console.log(i + 1 + ": " + t.slice(0, 110));
  });
  console.log("\n=== 源页图片行 ===");
  src.forEach((l, i) => { if (l.includes("![")) console.log(i + 1 + ": " + l.slice(0, 150)); });
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
