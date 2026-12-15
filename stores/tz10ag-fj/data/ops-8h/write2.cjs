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
  if (j.errors) console.log("GQLERR", JSON.stringify(j.errors).slice(0, 400));
  return j;
};
const MAIN = "gid://shopify/OnlineStoreTheme/189067198552";
const out = {};
(async () => {
  const mv = await gql('mutation($id:ID!,$moves:[MoveInput!]!){collectionReorderProducts(id:$id,moves:$moves){job{id done} userErrors{field message}}}',
    { id: "gid://shopify/Collection/514188673112", moves: [{ id: "gid://shopify/Product/15521516421208", newPosition: "0" }] });
  console.log("REORDER", JSON.stringify(mv.data || mv).slice(0, 400));

  // wait for the reorder job then read back
  await new Promise(r => setTimeout(r, 4000));
  const c = await gql('{collection(id:"gid://shopify/Collection/514188673112"){sortOrder products(first:20){nodes{handle}}}}');
  const order = c.data.collection.products.nodes.map(n => n.handle);
  console.log("ORDER AFTER", order.map((h, i) => i + ":" + h).join(" | "));

  // variant readback
  const p = await gql('{product(id:"gid://shopify/Product/15521516421208"){templateSuffix variants(first:10){nodes{id title price compareAtPrice inventoryQuantity availableForSale}}}}');
  console.log("VARIANTS", JSON.stringify(p.data.product.variants.nodes));

  // template readback: color CSS present
  const f = await gql('query($id:ID!){theme(id:$id){files(filenames:["templates/product.1to1.json"]){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}', { id: MAIN });
  const tpl = f.data.theme.files.nodes[0];
  const t = JSON.parse(tpl.body.content.replace(/^\/\*[\s\S]*?\*\/\s*/, ""));
  const liq = t.sections["main-product"].blocks["group_product_rjwCiM"].blocks["custom_liquid_priceLine"].settings.liquid;
  out.theme = {
    size: tpl.size,
    chars: tpl.body.content.length,
    nowSpan: (/<span class="gmx-now"[^>]*>/.exec(liq) || [""])[0],
    colorRule: /\.gmx-price,\.gmx-now,\.gmx-now \*\{color:#141414!important\}/.test(liq),
    nowHasColor: /<span class="gmx-now" style="[^"]*color:#141414/.test(liq),
    sectionOrder: t.order
  };
  out.collection = { order };
  out.variants = p.data.product.variants.nodes;
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/write2-result.json", JSON.stringify(out, null, 1));
  console.log("READBACK", JSON.stringify(out.theme));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
