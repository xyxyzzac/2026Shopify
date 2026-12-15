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
(async () => {
  const Q = "query($id:ID!,$c:String){theme(id:$id){files(first:250,after:$c){pageInfo{hasNextPage endCursor} nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}}}}";
  let cursor = null; const hits = [];
  for (let i = 0; i < 20; i++) {
    const d = await gql(Q, { id: MAIN, c: cursor });
    const f = d.theme.files;
    for (const n of f.nodes) {
      if (!/\.(liquid|json)$/.test(n.filename)) continue;
      const c = (n.body && n.body.content) || "";
      const re = /quantity\.(decrease|increase)[^\n]{0,120}/g;
      let m;
      while ((m = re.exec(c))) hits.push({ file: n.filename, text: m[0].slice(0, 130) });
    }
    if (!f.pageInfo.hasNextPage) break;
    cursor = f.pageInfo.endCursor;
  }
  console.log(JSON.stringify(hits, null, 1).slice(0, 5000));
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/i18n-qty-hits.json", JSON.stringify(hits, null, 1));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
