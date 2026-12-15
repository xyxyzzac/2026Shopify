const fs = require("fs");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token || raw.accessToken || Object.values(raw).find(v => typeof v === "string" && v.startsWith("shpat_"));
const gql = async (q, v) => {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST",
    headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, variables: v || {} })
  });
  const j = await r.json();
  if (j.errors) console.log("GQLERR", JSON.stringify(j.errors).slice(0, 500));
  return j;
};
const MAIN = "gid://shopify/OnlineStoreTheme/189067198552";
const PRODUCT = "gid://shopify/Product/15521513701464";
(async () => {
  const f = await gql('query($id:ID!){theme(id:$id){files(filenames:["templates/product.1to1.json"]){nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}}}}', { id: MAIN });
  const t = JSON.parse(f.data.theme.files.nodes[0].body.content.replace(/^\/\*[\s\S]*?\*\/\s*/, ""));
  const grp = t.sections["main-product"].blocks["group_product_rjwCiM"].blocks;

  // price line: own price + free-ship single line, was from variant compare_at_price
  grp["custom_liquid_priceLine"].settings.liquid = `<style>[data-type="_product-price"]{display:none!important}
.gmx-price{display:flex;align-items:baseline;gap:12px;margin:8px 0 6px;flex-wrap:wrap}
.gmx-now{font-size:26px;font-weight:700;letter-spacing:-.2px;color:#141414}
.gmx-was{font-size:16px;color:#9a9a9a;text-decoration:line-through}
.gmx-freeship{font-size:14px;color:#3d3d3d;margin:0 0 16px}</style>
{%- liquid
  assign v = product.selected_or_first_available_variant
  assign was = v.compare_at_price
  if was == blank or was <= v.price
    assign was = 0
  endif
-%}
<div class="gmx-price">
  <span class="gmx-now">{{ v.price | money }} EUR</span>
  {%- if was > 0 %}<span class="gmx-was">{{ was | money }} EUR</span>{% endif -%}
</div>
<p class="gmx-freeship">Free shipping on orders over &euro;29 · Ships within 3 business days.</p>`;

  // promo bar per source page
  grp["custom_liquid_promoBar"].settings.liquid = `<div style="border:1px solid #e6e6e6;border-radius:14px;padding:16px 18px;margin:0 0 18px;background:#fffdf7">
<div style="font-size:12px;letter-spacing:.14em;font-weight:700;color:#1f9d5c">LIMITED OFFER</div>
<div style="font-size:17px;font-weight:700;color:#141414;margin-top:6px">Ending soon</div>
<div style="font-size:15px;color:#3d3d3d;margin-top:2px">Only 15 left at this price</div>
<div style="font-size:14px;color:#8a4b00;margin-top:6px">🔥 <strong>High demand</strong> · Price may increase soon</div>
</div>`;

  // trust rows: three lines, keep as in brightmas
  grp["custom_liquid_trustRows"].settings.liquid = `<div style="display:grid;gap:8px;margin:14px 0 4px;font-size:14.5px;color:#2b2b2b">
<div>🌐 Worldwide shipping</div>
<div>↩️ 30-day returns &amp; exchanges</div>
<div>🔒 Secure payments</div>
</div>`;

  const body = JSON.stringify(t);
  const up = await gql('mutation($themeId:ID!,$files:[OnlineStoreThemeFilesUpsertFileInput!]!){themeFilesUpsert(themeId:$themeId,files:$files){userErrors{field message}}}',
    { themeId: MAIN, files: [{ filename: "templates/product.christmas.json", body: { type: "TEXT", value: body } }] });
  console.log("TPL UPLOAD", JSON.stringify(up.data ? up.data.themeFilesUpsert : up).slice(0, 400), "bytes", body.length);

  // description html
  const assets = JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/ops-8h/christmas-assets.json", "utf8"));
  let html = fs.readFileSync("stores/tz10ag-fj/data/ops-8h/christmas-desc.html", "utf8");
  html = html.replace("{{IMG1}}", assets.img1).replace("{{IMG2}}", assets.img2).replace("{{IMG3}}", assets.img3)
    .replace("{{IMG4}}", assets.img4).replace("{{WAREHOUSE}}", assets.warehouse)
    .replace("{{EMMA}}", assets.emma).replace("{{LUCAS}}", assets.lucas);
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/christmas-desc-final.html", html);
  console.log("desc chars", html.length, "brand hits", (html.match(/bdzuml/gi) || []).length);

  const pu = await gql('mutation($product:ProductUpdateInput!){productUpdate(product:$product){product{id templateSuffix descriptionHtml} userErrors{field message}}}',
    { product: { id: PRODUCT, descriptionHtml: html, templateSuffix: "christmas" } });
  console.log("PRODUCT UPDATE", JSON.stringify(pu.data ? { errs: pu.data.productUpdate.userErrors, suffix: pu.data.productUpdate.product.templateSuffix, len: pu.data.productUpdate.product.descriptionHtml.length } : pu).slice(0, 500));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
