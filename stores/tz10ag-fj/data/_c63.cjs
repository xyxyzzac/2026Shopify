const fs = require("fs");
const crypto = require("crypto");
const tok = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8")).access_token;
async function gql(query, variables) {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": tok },
    body: JSON.stringify({ query, variables: variables || {} }),
  });
  const j = await r.json();
  if (j.errors) throw new Error("GQLERR " + JSON.stringify(j.errors).slice(0, 400));
  return j.data;
}
const Q = `query($id:ID!,$after:String){theme(id:$id){files(first:100,after:$after){nodes{filename size body{__typename ... on OnlineStoreThemeFileBodyText{content} ... on OnlineStoreThemeFileBodyUrl{url}}} pageInfo{hasNextPage endCursor}}}}`;

async function dump(themeId) {
  const out = {};
  let after = null;
  for (let i = 0; i < 12; i++) {
    const d = await gql(Q, { id: themeId, after });
    for (const n of d.theme.files.nodes) {
      let body = n.body.content;
      if (body === undefined || body === null) body = await (await fetch(n.body.url)).text();
      out[n.filename] = crypto.createHash("sha256").update(body).digest("hex");
    }
    if (!d.theme.files.pageInfo.hasNextPage) break;
    after = d.theme.files.pageInfo.endCursor;
  }
  return out;
}

(async () => {
  const COPY = "gid://shopify/OnlineStoreTheme/189067198552";
  const MAIN = "gid://shopify/OnlineStoreTheme/189062381656";
  const [c, m] = await Promise.all([dump(COPY), dump(MAIN)]);
  const prefixes = ["templates/", "sections/", "snippets/", "config/"];
  const keys = (o) => Object.keys(o).filter((k) => prefixes.some((p) => k.startsWith(p))).sort();
  const ck = new Set(keys(c));
  const mk = new Set(keys(m));
  const onlyCopy = [...ck].filter((k) => !mk.has(k));
  const onlyMain = [...mk].filter((k) => !ck.has(k));
  const changed = [...ck].filter((k) => mk.has(k) && c[k] !== m[k]);
  const res = {
    readAt: new Date().toISOString(),
    copyFiles: Object.keys(c).length,
    mainFiles: Object.keys(m).length,
    scopedCopy: ck.size,
    scopedMain: mk.size,
    onlyCopy,
    onlyMain,
    changed,
    changedDetail: changed.map((k) => ({ filename: k, copySha: c[k].slice(0, 12), mainSha: m[k].slice(0, 12) })),
    hashes: { copy: c, main: m },
  };
  fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/prepublish-diff.json", JSON.stringify(res, null, 1));
  console.log(JSON.stringify({ copyFiles: res.copyFiles, mainFiles: res.mainFiles, onlyCopy, onlyMain, changed, changedDetail: res.changedDetail }, null, 1));
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
