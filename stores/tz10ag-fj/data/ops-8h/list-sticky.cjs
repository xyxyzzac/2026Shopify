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
  const names = [];
  let cursor = null;
  for (let i = 0; i < 20; i++) {
    const d = await gql("query($id:ID!,$c:String){theme(id:$id){files(first:250,after:$c){pageInfo{hasNextPage endCursor} nodes{filename}}}}", { id: MAIN, c: cursor });
    const f = d.theme.files;
    names.push(...f.nodes.map(n => n.filename));
    if (!f.pageInfo.hasNextPage) break;
    cursor = f.pageInfo.endCursor;
  }
  const sticky = names.filter(n => /sticky/i.test(n));
  console.log("total", names.length, "stickyFiles", JSON.stringify(sticky, null, 1));
  // also which files reference sticky_atc
  const cand = names.filter(n => /\.(liquid|json)$/.test(n));
  console.log("candidates", cand.length);
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
