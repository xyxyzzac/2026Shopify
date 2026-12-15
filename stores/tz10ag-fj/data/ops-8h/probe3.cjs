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
  if (j.errors) console.log("GQLERR", JSON.stringify(j.errors).slice(0, 500));
  return j;
};
(async () => {
  const j = JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/ops-8h/templates__product.1to1.json", "utf8").replace(/^\/\*[\s\S]*?\*\/\s*/, ""));
  const grp = j.sections["main-product"].blocks["group_product_rjwCiM"];
  console.log("group block_order:", JSON.stringify((grp.blocks || {}).constructor === Object ? (j.sections["main-product"].block_order || []) : []));
  const g = grp.blocks || {};
  for (const [k, b] of Object.entries(g)) {
    console.log("  block", k, "type", b.type || "(static)");
    if (b.type === "custom_liquid") {
      const liq = (b.settings || {}).custom_liquid || "";
      console.log("   len", liq.length);
      if (/gmx-now|priceLine|gmx-was/.test(liq)) {
        const st = liq.match(/<style>[\s\S]*?<\/style>/);
        console.log("   CSS >>>", st ? st[0] : "(no style)");
      }
    }
    if (b.blocks && Object.keys(b.blocks).length) console.log("   nested:", Object.keys(b.blocks));
  }
  const c = await gql('{collectionByHandle(handle:"christmas-promotion"){id title sortOrder productsCount{count} products(first:20){nodes{handle title}}}}');
  console.log("\ncollection:", JSON.stringify(c.data, null, 1).slice(0, 2000));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
