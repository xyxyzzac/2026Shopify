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
  const t = await gql(`query($id:ID!){theme(id:$id){files(filenames:["templates/product.1to1-cam.json"],first:1){nodes{size updatedAt body{__typename ... on OnlineStoreThemeFileBodyText{content} ... on OnlineStoreThemeFileBodyUrl{url}}}}}}`, { id: "gid://shopify/OnlineStoreTheme/189067198552" });
  const n = t.theme.files.nodes[0];
  const raw = n.body.content || (await (await fetch(n.body.url)).text());
  fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/tpl-live-0445.json", raw);
  const p = JSON.parse(raw.replace(/^\/\*[\s\S]*?\*\/\s*/, ""));
  const g = p.sections["main-product"].blocks["group_product_rjwCiM"];
  const liq = (k) => (g.blocks[k] && g.blocks[k].settings.liquid) || "";
  const all = JSON.stringify(g);
  const c = (s) => all.split(s).length - 1;
  const local = JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/product.1to1cam.json", "utf8"));
  const lg = local.sections["main-product"].blocks["group_product_rjwCiM"];
  const lliq = (k) => (lg.blocks[k] && lg.blocks[k].settings.liquid) || "";
  const out = {
    size: n.size, updatedAt: n.updatedAt,
    banned: { tenTo17: c("10–17"), within2: c("2 business days"), upTo7: c("up to 7"), tenBiz: c("10 business days"), fiveTo7: c("5–7") },
    promo: liq("custom_liquid_promoBar").replace(/\s+/g, " ").slice(0, 320),
    detailsLen: liq("custom_liquid_details").length,
    localDetailsLen: lliq("custom_liquid_details").length,
    detailsEqualLocal: liq("custom_liquid_details") === lliq("custom_liquid_details"),
    promoEqualLocal: liq("custom_liquid_promoBar") === lliq("custom_liquid_promoBar"),
    priceEqualLocal: liq("custom_liquid_priceLine") === lliq("custom_liquid_priceLine"),
    trustEqualLocal: liq("custom_liquid_trust3") === lliq("custom_liquid_trust3"),
    detailsSummaryCount: (liq("custom_liquid_details").match(/<summary/g) || []).length,
  };
  console.log(JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/tpl-diff-0445.json", JSON.stringify(out, null, 1));
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
