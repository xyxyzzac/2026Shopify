const fs = require("fs");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token;
const MAIN = "gid://shopify/OnlineStoreTheme/189067198552";
const gql = async (q, v) => {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST", headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, variables: v || {} })
  });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 400));
  return j.data;
};
const clean = (s) => s.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, "");
const mustOnce = (s, a, b, label) => {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(`[${label}] expected 1 occurrence, got ${n}`);
  return s.split(a).join(b);
};

const SPLIT_CAM = `Ships within 3 business days</div>
<div class="gmx-freeship" style="font-size:13px;color:#1a1a1a;margin:0 0 14px">Free shipping &mdash; this order qualifies</div>`;
const SPLIT_XMAS = `<p class="gmx-ship">Ships within 3 business days</p>
<p class="gmx-freeship">Free shipping &mdash; this order qualifies</p>`;

(async () => {
  const apply = process.argv.includes("--apply");
  const files = ["templates/product.1to1.json", "templates/product.1to1-cam.json", "templates/product.christmas.json"];
  const d = await gql("query($id:ID!,$f:[String!]!){theme(id:$id){files(filenames:$f){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}", { id: MAIN, f: files });
  const upserts = [];
  const plan = [];
  for (const n of d.theme.files.nodes) {
    const obj = JSON.parse(clean(n.body.content));
    const sec = obj.sections["main-product"];
    const grp = sec.blocks["group_product_rjwCiM"];
    sec.settings = sec.settings || {};
    sec.settings.sticky_atc = true;
    const btn = Object.values(grp.blocks).find(b => b.type === "_product-buy-button");
    btn.settings.show_price_variant = true;
    let liqChanged = 0;
    if (n.filename === "templates/product.1to1-cam.json") {
      const p = grp.blocks["custom_liquid_priceLine"];
      const before = p.settings.liquid;
      p.settings.liquid = mustOnce(before, `Ships within 3 business days.</div>`, SPLIT_CAM, "cam-freeship");
      liqChanged = before.length !== p.settings.liquid.length ? 1 : 0;
    } else if (n.filename === "templates/product.christmas.json") {
      const p = grp.blocks["custom_liquid_priceLine"];
      const before = p.settings.liquid;
      p.settings.liquid = mustOnce(before, `<p class="gmx-freeship">Free shipping on orders over &euro;29 · Ships within 3 business days.</p>`, SPLIT_XMAS, "xmas-freeship");
      liqChanged = 1;
    } else {
      const p = grp.blocks["custom_liquid_priceLine"];
      const before = p.settings.liquid;
      const trust = `
<div class="gmx-ship" style="font-size:13px;color:#1a1a1a;margin:-8px 0 4px">Ships within 3 business days</div>
<div class="gmx-freeship" style="font-size:13px;color:#1a1a1a;margin:0 0 14px">Free shipping &mdash; this order qualifies</div>
<script>`;
      p.settings.liquid = mustOnce(before, `\n<script>`, trust, "brightmas-trust");
      liqChanged = 1;
      const tr = grp.blocks["custom_liquid_trustRows"];
      if (tr && /Shipped with in 24 hours/.test(tr.settings.liquid)) {
        tr.settings.liquid = tr.settings.liquid.split("Shipped with in 24 hours").join("Ships within 3 business days");
      }
    }
    const out = JSON.stringify(obj, null, 1);
    upserts.push({ filename: n.filename, body: { type: "TEXT", value: out } });
    plan.push({ filename: n.filename, size: n.size, chars: out.length, sticky_atc: sec.settings.sticky_atc, show_price_variant: btn.settings.show_price_variant, liqChanged });
  }
  console.log("PLAN", JSON.stringify(plan, null, 1));
  if (!apply) { console.log("DRY-RUN. pass --apply"); return; }
  for (const u of upserts) {
    const r = await gql("mutation($themeId:ID!,$files:[OnlineStoreThemeFilesUpsertFileInput!]!){themeFilesUpsert(themeId:$themeId, files:$files){userErrors{field message}}}", { themeId: MAIN, files: [u] });
    console.log("UPSERT", u.filename, JSON.stringify(r.themeFilesUpsert));
  }
  const rb = await gql("query($id:ID!,$f:[String!]!){theme(id:$id){files(filenames:$f){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}", { id: MAIN, f: files });
  const res = [];
  for (const n of rb.theme.files.nodes) {
    const obj = JSON.parse(clean(n.body.content));
    const sec = obj.sections["main-product"];
    const grp = sec.blocks["group_product_rjwCiM"];
    const btn = Object.values(grp.blocks).find(b => b.type === "_product-buy-button");
    const allLiq = Object.values(grp.blocks).map(b => (b.settings || {}).liquid || "").join("\n");
    res.push({
      filename: n.filename, size: n.size,
      sticky_atc: sec.settings.sticky_atc,
      show_price_variant: btn.settings.show_price_variant,
      shipLine: (allLiq.match(/Ships within 3 business days/g) || []).length,
      splitSecond: (allLiq.match(/Free shipping &mdash; this order qualifies/g) || []).length,
      oldCombined: (allLiq.match(/Free shipping on orders over/g) || []).length,
      shipped24: (allLiq.match(/Shipped with in 24 hours/g) || []).length,
    });
  }
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/p0-2-3-readback.json", JSON.stringify(res, null, 1));
  console.log("READBACK", JSON.stringify(res, null, 1));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
