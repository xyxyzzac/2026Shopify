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
  const d = await gql("query($id:ID!,$f:[String!]!){theme(id:$id){files(filenames:$f){nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}}}}", { id: MAIN, f: TPL });
  for (const n of d.theme.files.nodes) {
    const obj = JSON.parse(clean(n.body.content));
    fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/" + n.filename.replace(/\//g, "__"), JSON.stringify(obj, null, 1));
    const sec = obj.sections["main-product"];
    console.log("=== " + n.filename + " sections=" + Object.keys(obj.sections).join(","));
    console.log("   main-product.order=" + JSON.stringify(sec.order));
    for (const [k, b] of Object.entries(sec.blocks)) {
      console.log("   BLOCK " + k + " type=" + b.type + " block_order=" + JSON.stringify(b.block_order));
      if (b.blocks) for (const [bk, bb] of Object.entries(b.blocks)) {
        const s = bb.settings || {};
        const keys = Object.keys(s).filter(x => !/liquid/.test(x));
        console.log("      " + bk + " (" + bb.type + ") " + JSON.stringify(keys.reduce((o, x) => (o[x] = s[x], o), {})));
        if (s.liquid) console.log("      -- " + bk + ".liquid " + s.liquid.length + " chars");
      }
    }
  }
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
