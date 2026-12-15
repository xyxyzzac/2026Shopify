const fs = require("fs");
const t = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8")).access_token;
const q = `query($id:ID!){theme(id:$id){files(first:250){nodes{filename}}}}`;
(async () => {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST", headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": t },
    body: JSON.stringify({ query: q, variables: { id: "gid://shopify/OnlineStoreTheme/189061365848" } }),
  });
  const j = await r.json();
  if (!j.data) { console.log(JSON.stringify(j)); return; }
  const names = j.data.theme.files.nodes.map(n => n.filename);
  console.log(names.filter(n => /^blocks\/_product|^sections\/main-product-tabs|^blocks\/_custom|^sections\//.test(n)).join("\n"));
})();
