const fs = require("fs");
const shops = {
  glomyx: ".tools/secrets/store-token-glomyx.json",
  wardrobeclear: ".tools/secrets/store-token.json"
};
function tk(p) {
  const raw = JSON.parse(fs.readFileSync(p, "utf8"));
  return raw.access_token || raw.token || raw.accessToken || Object.values(raw).find(v => typeof v === "string" && v.startsWith("shpat_"));
}
async function gql(shop, token, q, v) {
  const r = await fetch("https://" + shop + ".myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST",
    headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, variables: v || {} })
  });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 300));
  return j;
}
const PATTERNS = [
  ["double_amp", /&amp;amp;/g],
  ["nbsp_literal", /&nbsp;|&amp;nbsp;/g],
  ["bare_amp_space", /(?:^|[\s>"'])[^<>&\s]{1,40} & [^<>&\s]{1,40}/g],
  ["amp_no_space", /&(?![a-zA-Z]+;|#\d+;)/g]
];
(async () => {
  const report = {};
  for (const [shopName, tokenPath] of Object.entries(shops)) {
    const shop = shopName === "glomyx" ? "tz10ag-fj" : "xhj8pg-ir";
    const token = tk(tokenPath);
    const out = { products: [], pages: [], themes: [] };
    let cursor = null;
    for (let i = 0; i < 12; i++) {
      const q = await gql(shop, token, 'query($c:String){products(first:100,after:$c){pageInfo{hasNextPage endCursor} nodes{id handle title descriptionHtml}}}', { c: cursor });
      for (const p of q.data.products.nodes) {
        const html = p.descriptionHtml || "";
        const hits = {};
        let bad = false;
        for (const [k, re] of PATTERNS) {
          const n = (html.match(re) || []).length;
          if (n) { hits[k] = n; bad = true; }
        }
        if (bad) out.products.push({ id: p.id, handle: p.handle, hits });
      }
      if (!q.data.products.pageInfo.hasNextPage) break;
      cursor = q.data.products.pageInfo.endCursor;
    }
    const pg = await gql(shop, token, '{pages(first:100){nodes{id handle title body}}}');
    for (const p of pg.data.pages.nodes) {
      const html = p.body || "";
      const hits = {};
      let bad = false;
      for (const [k, re] of PATTERNS) {
        const n = (html.match(re) || []).length;
        if (n) { hits[k] = n; bad = true; }
      }
      if (bad) out.pages.push({ id: p.id, handle: p.handle, hits });
    }
    const th = await gql(shop, token, '{themes(first:20){nodes{id name role}}}');
    const main = th.data.themes.nodes.find(t => t.role === "MAIN");
    if (main) {
      const files = await gql(shop, token, 'query($id:ID!){theme(id:$id){files(first:250){nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}}}}', { id: main.id });
      for (const f of files.data.theme.files.nodes) {
        const c = (f.body && f.body.content) || "";
        if (!/\.(json|liquid)$/.test(f.filename)) continue;
        const dbl = (c.match(/&amp;amp;/g) || []).length;
        const nbsp = (c.match(/&nbsp;/g) || []).length;
        if (dbl || nbsp) out.themes.push({ file: f.filename, double_amp: dbl, nbsp });
      }
    }
    report[shopName] = { main: main && main.id, ...out };
    console.log(shopName, "products", out.products.length, "pages", out.pages.length, "themeFiles", out.themes.length);
  }
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/amp-scan.json", JSON.stringify(report, null, 1));
  console.log(JSON.stringify(report, null, 1).slice(0, 1500));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
