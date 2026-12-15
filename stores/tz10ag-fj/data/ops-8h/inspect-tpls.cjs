const fs = require("fs");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token;
const MAIN = "gid://shopify/OnlineStoreTheme/189067198552";
const TPL = ["templates/product.1to1.json", "templates/product.1to1-cam.json", "templates/product.christmas.json"];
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
(async () => {
  const d = await gql("query($id:ID!,$f:[String!]!){theme(id:$id){files(filenames:$f){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}", { id: MAIN, f: TPL });
  for (const n of d.theme.files.nodes) {
    const obj = JSON.parse(clean(n.body.content));
    const sec = obj.sections["main-product"];
    const grp = sec.blocks[sec.block_order[0]];
    const out = { file: n.filename, size: n.size, order: sec.block_order, sticky: sec.settings.sticky_atc, promoBlocks: [] };
    for (const [k, b] of Object.entries(grp.blocks)) {
      const s = b.settings || {};
      const rec = { key: k, type: b.type };
      if (s.liquid) rec.liquidChars = s.liquid.length;
      for (const kk of ["show_price_variant", "sticky_atc", "show_dynamic_checkout"]) {
        if (kk in s) rec[kk] = s[kk];
        if (kk in sec.settings) rec["sec_" + kk] = sec.settings[kk];
      }
      out.promoBlocks.push(rec);
    }
    // freeship snippet
    const freeKey = Object.keys(grp.blocks).find(k => (grp.blocks[k].settings || {}).liquid && /gmx-freeship/.test(grp.blocks[k].settings.liquid));
    out.freeshipKey = freeKey || null;
    if (freeKey) {
      const liq = grp.blocks[freeKey].settings.liquid;
      const i = liq.indexOf("gmx-freeship");
      out.freeshipSnippet = liq.slice(Math.max(0, i - 400), i + 400);
    }
    console.log(JSON.stringify(out, null, 1));
  }
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
