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
  if (j.errors) { console.log("GQLERR", JSON.stringify(j.errors).slice(0, 500)); process.exitCode = 1; }
  return j;
};
const MAIN = "gid://shopify/OnlineStoreTheme/189067198552";
const out = {};
(async () => {
  // 1) brightmas product + variants
  const p = await gql('{product(handle:"brightmas-smart-balcony-lights"){id descriptionHtml templateSuffix variants(first:10){nodes{id title price compareAtPrice availableForSale inventoryQuantity}}}}')
    .catch(() => null);
  let prod = p && p.data && p.data.product;
  if (!prod) {
    const q = await gql('{products(first:1,query:"handle:brightmas-smart-balcony-lights"){nodes{id title templateSuffix variants(first:10){nodes{id title price compareAtPrice inventoryQuantity}}}}}');
    prod = q.data.products.nodes[0];
  }
  console.log("PRODUCT", JSON.stringify(prod, null, 1));
  out.before = prod;

  const v1 = prod.variants.nodes.find(v => /1x1m/.test(v.title));
  console.log("target variant", v1 && v1.id, v1 && v1.title, "compareAt=", v1 && v1.compareAtPrice);

  // 2) write compareAtPrice 159.99
  if (v1) {
    const m = await gql('mutation($productId:ID!,$variants:[ProductVariantsBulkInput!]!){productVariantsBulkUpdate(productId:$productId,variants:$variants){productVariants{id title price compareAtPrice} userErrors{field message}}}',
      { productId: prod.id, variants: [{ id: v1.id, compareAtPrice: "159.99" }] });
    console.log("COMPARE WRITE", JSON.stringify(m.data ? m.data.productVariantsBulkUpdate : m).slice(0, 600));
    out.compareWrite = m.data && m.data.productVariantsBulkUpdate;
  }

  // 3) reorder collection: brightmas to position 0
  const c = await gql('{collection(id:"gid://shopify/Collection/514188673112"){id title sortOrder products(first:20){nodes{id handle}}}}');
  const nodes = c.data.collection.products.nodes;
  console.log("collection before:", nodes.map((n, i) => i + ":" + n.handle).join(" | "));
  const move = await gql('mutation($id:ID!,$moves:[MoveInput!]!){collectionReorderProducts(id:$id,moves:$moves){job{id} userErrors{field message}}}',
    { id: "gid://shopify/Collection/514188673112", moves: [{ id: prod.id, newPosition: 0 }] });
  console.log("REORDER", JSON.stringify(move).slice(0, 600));
  out.reorder = move.data && move.data.collectionReorderProducts;

  // 4) price color fix on MAIN PDP template
  const f = await gql('query($id:ID!,$fns:[String!]!){theme(id:$id){files(filenames:$fns){nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}}}}',
    { id: MAIN, fns: ["templates/product.1to1.json"] });
  let tpl = f.data.theme.files.nodes[0].body.content || "";
  const clean = tpl.replace(/^\/\*[\s\S]*?\*\/\s*/, "");
  const t = JSON.parse(clean);
  const block = t.sections["main-product"].blocks["group_product_rjwCiM"].blocks["custom_liquid_priceLine"];
  let liq = block.settings.liquid;
  const beforeLen = liq.length;
  const beforeGrey = /gmx-now[^>]*style="([^"]*)"/.exec(liq);
  console.log("gmx-now before style:", beforeGrey && beforeGrey[1]);
  if (/color:#141414/.test(liq) === false) {
    liq = liq.replace(/(<span class="gmx-now" style=")([^"]*)(")/, function (_, a, st, c2) {
      const st2 = /color:/.test(st) ? st : st + ";color:#141414";
      return a + st2 + c2;
    });
    liq = liq.replace("</style>", ".gmx-price,.gmx-now,.gmx-now *{color:#141414!important}</style>", 1);
  }
  block.settings.liquid = liq;
  const body = JSON.stringify(t);
  const up = await gql('mutation($themeId:ID!,$files:[OnlineStoreThemeFilesUpsertFileInput!]!){themeFilesUpsert(themeId:$themeId,files:$files){userErrors{field message}}}',
    { themeId: MAIN, files: [{ filename: "templates/product.1to1.json", body: { type: "TEXT", value: body } }] });
  console.log("UPLOAD", JSON.stringify(up.data ? up.data.themeFilesUpsert : up).slice(0, 400));
  out.colorWrite = { beforeLen, afterLen: liq.length, hadColor: /color:#141414/.test(liq) };

  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/write1-result.json", JSON.stringify(out, null, 1));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
