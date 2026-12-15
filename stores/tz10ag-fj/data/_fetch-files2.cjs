const fs = require("fs");
const t = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8")).access_token;
const themeId = "gid://shopify/OnlineStoreTheme/189061365848";
const files = ["blocks/_product-description.liquid", "blocks/_product-medias.liquid", "blocks/_product-buy-button.liquid", "sections/main-product-tabs.liquid", "blocks/_product-tab-des.liquid"];
const q = `query($id:ID!,$names:[String!]!){theme(id:$id){files(first:50,filenames:$names){nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
(async () => {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST", headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": t },
    body: JSON.stringify({ query: q, variables: { id: themeId, names: files } }),
  });
  const j = await r.json();
  if (!j.data) { console.log(JSON.stringify(j)); return; }
  const dir = "stores/tz10ag-fj/data/theme-1to1";
  for (const n of j.data.theme.files.nodes) {
    fs.writeFileSync(dir + "/" + n.filename.replace(/\//g, "__"), n.body.content, "utf8");
    console.log(n.filename, n.body.content.length);
  }
})();
