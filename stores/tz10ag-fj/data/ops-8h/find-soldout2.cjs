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
  const Q = "query($id:ID!,$c:String){theme(id:$id){files(first:250,after:$c){pageInfo{hasNextPage endCursor} nodes{filename contentType size body{... on OnlineStoreThemeFileBodyText{content} ... on OnlineStoreThemeFileBodyUrl{url}}}}}}";
  let cursor = null; const all = [];
  for (let i = 0; i < 20; i++) {
    const r = await gql(Q, { id: MAIN, c: cursor });
    const f = r.data.theme.files;
    all.push(...f.nodes);
    if (!f.pageInfo.hasNextPage) break;
    cursor = f.pageInfo.endCursor;
  }
  console.log("files", all.length);
  const js = all.filter(n => /assets\/.*\.js$/.test(n.filename));
  console.log("js files", js.length, js.map(n => n.filename).join(", "));
  const locales = all.filter(n => /locales\/.*\.json$/.test(n.filename));
  console.log("locales", locales.map(n => n.filename).join(", "));
  const hitsJS = [];
  for (const n of js) {
    const c = (n.body && n.body.content) || "";
    if (/Variant sold out|sold out/i.test(c)) {
      const m = c.match(/[^\n]{0,120}sold out[^\n]{0,120}/ig) || [];
      hitsJS.push({ file: n.filename, sample: m.slice(0, 3) });
    }
  }
  console.log(JSON.stringify(hitsJS, null, 1).slice(0, 3000));
  // locale strings
  for (const n of locales) {
    if (!/en\.default\.json/.test(n.filename)) continue;
    const c = (n.body && n.body.content) || "";
    const m = c.match(/[^\n]{0,80}sold_out[^\n]{0,120}/ig) || [];
    console.log("LOCALE", n.filename, JSON.stringify(m.slice(0, 5), null, 1));
    fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/locale-en.json", c);
  }
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
