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
const TID = "gid://shopify/OnlineStoreTheme/189067198552";
(async () => {
  const body = fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/product.1to1cam.json", "utf8");
  const up = await gql(`mutation($themeId:ID!,$files:[OnlineStoreThemeFilesUpsertFileInput!]!){themeFilesUpsert(themeId:$themeId,files:$files){upsertedThemeFiles{filename size} userErrors{field message}}}`, { themeId: TID, files: [{ filename: "templates/product.1to1-cam.json", body: { type: "TEXT", value: body } }] });
  console.log("PUSH", JSON.stringify(up.themeFilesUpsert));
  const t = await gql(`query($id:ID!){theme(id:$id){files(filenames:["templates/product.1to1-cam.json"],first:1){nodes{size updatedAt body{__typename ... on OnlineStoreThemeFileBodyText{content} ... on OnlineStoreThemeFileBodyUrl{url}}}}}}`, { id: TID });
  const n = t.theme.files.nodes[0];
  const raw = n.body.content || (await (await fetch(n.body.url)).text());
  const p = JSON.parse(raw.replace(/^\/\*[\s\S]*?\*\/\s*/, ""));
  const g = p.sections["main-product"].blocks["group_product_rjwCiM"];
  const all = JSON.stringify(g);
  const c = (s) => all.split(s).length - 1;
  const out = {
    size: n.size, updatedAt: n.updatedAt, order: g.block_order,
    bannedNow: { tenTo17: c("10–17"), within2: c("2 business days"), upTo7: c("up to 7"), within3: c("3 business days after payment is confirmed"), nineThirteen: c("9–13"), refund10: c("10 business days"), fiveTo7: c("5–7 business days") },
    detailsSummaries: (g.blocks["custom_liquid_details"].settings.liquid.match(/<summary/g) || []).length,
    freeShip: g.blocks["custom_liquid_priceLine"].settings.liquid.includes("gmx-freeship"),
    promoSpots: (g.blocks["custom_liquid_promoBar"].settings.liquid.match(/\d+ spots remaining/) || ["-"])[0],
  };
  console.log(JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/tpl-restore-0446.json", JSON.stringify(out, null, 1));
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
