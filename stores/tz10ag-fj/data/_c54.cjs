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
  const t = await gql(`query($id:ID!){theme(id:$id){name role files(filenames:["templates/product.1to1-cam.json"],first:1){nodes{size updatedAt body{__typename ... on OnlineStoreThemeFileBodyText{content} ... on OnlineStoreThemeFileBodyUrl{url}}}}}}`, { id: "gid://shopify/OnlineStoreTheme/189067198552" });
  const n = t.theme.files.nodes[0];
  const raw = n.body.content || (await (await fetch(n.body.url)).text());
  const p = JSON.parse(raw.replace(/^\/\*[\s\S]*?\*\/\s*/, ""));
  const g = p.sections["main-product"].blocks["group_product_rjwCiM"];
  const liq = (k) => (g.blocks[k] && g.blocks[k].settings.liquid) || "";
  const cam = await gql(`query{product(id:"gid://shopify/Product/15581384867928"){templateSuffix updatedAt descriptionHtml}}`);
  const bm = await gql(`query{product(id:"gid://shopify/Product/15521516421208"){templateSuffix updatedAt descriptionHtml}}`);
  const out = {
    theme: { name: t.theme.name, role: t.theme.role },
    tpl: {
      size: n.size, updatedAt: n.updatedAt,
      order: g.block_order,
      blocks: Object.keys(g.blocks),
      freeShip: liq("custom_liquid_priceLine").includes("gmx-freeship"),
      trust3: /Worldwide shipping/.test(liq("custom_liquid_trust3")) && /30-day returns/.test(liq("custom_liquid_trust3")),
      details: /<details/.test(liq("custom_liquid_details")),
      detailsCount: (liq("custom_liquid_details").match(/<details/g) || []).length,
      promoSpots: (liq("custom_liquid_promoBar").match(/\d+ spots remaining/) || ["-"])[0],
    },
    camera: { suffix: cam.product.templateSuffix, updatedAt: cam.product.updatedAt, chars: (cam.product.descriptionHtml || "").length, hasShipThenSecure: /Shipping & Returns/.test(cam.product.descriptionHtml || "") && /Secure payments/.test(cam.product.descriptionHtml || "") },
    brightmas: { suffix: bm.product.templateSuffix, updatedAt: bm.product.updatedAt, chars: (bm.product.descriptionHtml || "").length, within3: (bm.product.descriptionHtml || "").split("3 business days after payment is confirmed").length - 1, tenTo17: (bm.product.descriptionHtml || "").split("10–17 business days").length - 1 },
  };
  console.log(JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/state-check-0445.json", JSON.stringify(out, null, 1));
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
