const fs = require("fs");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token;
const gql = async (q, v) => {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST", headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, variables: v || {} })
  });
  const j = await r.json();
  if (j.errors) console.log("ERR", JSON.stringify(j.errors).slice(0, 300));
  return j;
};
const MAIN = "gid://shopify/OnlineStoreTheme/189067198552";
(async () => {
  let cursor = null, hits = [];
  const Q = "query($id:ID!,$c:String){theme(id:$id){files(first:250,after:$c){pageInfo{hasNextPage endCursor} nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}}}}";
  for (let i = 0; i < 20; i++) {
    const r = await gql(Q, { id: MAIN, c: cursor });
    const f = r.data.theme.files;
    for (const n of f.nodes) {
      const c = (n.body && n.body.content) || "";
      if (!/\.(json|liquid)$/.test(n.filename)) continue;
      if (/sold[ _]out/i.test(c)) {
        const m = c.match(/[^\n]{0,140}sold[ _]out[^\n]{0,140}/ig) || [];
        hits.push({ filename: n.filename, n: m.length, sample: m.slice(0, 2) });
      }
    }
    if (!f.pageInfo.hasNextPage) break;
    cursor = f.pageInfo.endCursor;
  }
  console.log(JSON.stringify(hits, null, 1).slice(0, 4000));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
