const fs = require("fs");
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
const COPY = "gid://shopify/OnlineStoreTheme/189067198552";
(async () => {
  const pub = await gql(`mutation($id:ID!){themePublish(id:$id){theme{id name role updatedAt} userErrors{field message}}}`, { id: COPY });
  console.log("PUBLISH", JSON.stringify(pub.themePublish));
  if (pub.themePublish.userErrors.length) throw new Error("publish has userErrors");
  const list = await gql(`query{themes(first:30){nodes{id name role updatedAt}}}`);
  const mains = list.themes.nodes.filter((t) => t.role === "MAIN");
  console.log("MAIN_COUNT", mains.length, JSON.stringify(mains));
  const out = { publish: pub.themePublish, mains, all: list.themes.nodes };
  fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/publish-result.json", JSON.stringify(out, null, 1));
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
