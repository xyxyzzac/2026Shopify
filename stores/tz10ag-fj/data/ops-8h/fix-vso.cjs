const fs = require("fs");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token;
const MAIN = "gid://shopify/OnlineStoreTheme/189067198552";
const SRC = "stores/tz10ag-fj/data/ops-8h/product-variant-options.liquid";
const OUT = "stores/tz10ag-fj/data/ops-8h/product-variant-options.fixed.liquid";

const gql = async (q, v) => {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST", headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, variables: v || {} })
  });
  const j = await r.json();
  if (j.errors) throw new Error("GQL " + JSON.stringify(j.errors).slice(0, 400));
  return j.data;
};

const OLD = `{%- unless hide_sold_out %}<span class="sr-only">{{ 'products.product.variant_sold_out' | t }}</span>{% endunless -%}`;
const NEW = `{%- unless hide_sold_out %}{% if option_soldout or option_unavailable %}<span class="sr-only">{{ 'products.product.variant_sold_out' | t }}</span>{% endif %}{% endunless -%}`;

const src = fs.readFileSync(SRC, "utf8");
const before = src.split(OLD).length - 1;
if (before !== 8) throw new Error("expected 8 occurrences, got " + before);
let fixed = src.split(OLD).join(NEW);
fs.writeFileSync(OUT, fixed);
console.log(JSON.stringify({ chars: fixed.length, occurrences: before, ifBlocks: (fixed.split("{% if option_soldout or option_unavailable %}").length - 1) }));

(async () => {
  const dry = process.argv.includes("--apply") ? false : true;
  if (dry) { console.log("DRY-RUN only. pass --apply"); return; }
  const d = await gql(`mutation($themeId:ID!,$files:[OnlineStoreThemeFilesUpsertFileInput!]!){
    themeFilesUpsert(themeId:$themeId, files:$files){ userErrors{field message} }
  }`, { themeId: MAIN, files: [{ filename: "snippets/product-variant-options.liquid", body: { type: "TEXT", value: fixed } }] });
  console.log("UPSERT", JSON.stringify(d.themeFilesUpsert));
  const rb = await gql(`query($id:ID!,$f:[String!]!){theme(id:$id){files(filenames:$f){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`,
    { id: MAIN, f: ["snippets/product-variant-options.liquid"] });
  const c = rb.theme.files.nodes[0].body.content;
  const rbObj = {
    size: rb.theme.files.nodes[0].size,
    chars: c.length,
    conditionalBlocks: c.split("{% if option_soldout or option_unavailable %}").length - 1,
    oldPattern: c.split(OLD).length - 1,
    newPattern: c.split(NEW).length - 1,
  };
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/vso-readback.json", JSON.stringify(rbObj, null, 1));
  console.log("READBACK", JSON.stringify(rbObj));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
