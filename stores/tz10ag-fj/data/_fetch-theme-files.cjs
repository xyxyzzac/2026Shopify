const fs = require("fs");
const t = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8")).access_token;
const themeId = process.argv[2] || "gid://shopify/OnlineStoreTheme/189061365848";
const outDir = process.argv[3] || "stores/tz10ag-fj/data/theme-1to1";
const q = `query($id:ID!){theme(id:$id){id name role files(first:50,filenames:["templates/product.1to1.json","templates/product.json","templates/index.json","templates/cart.json","config/settings_data.json","sections/main-product.liquid","snippets/hdt_compare_at_price.liquid"]){nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
(async () => {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": t },
    body: JSON.stringify({ query: q, variables: { id: themeId } }),
  });
  const j = await r.json();
  if (!j.data) { console.log(JSON.stringify(j.errors || j)); process.exit(1); }
  fs.mkdirSync(outDir, { recursive: true });
  for (const n of j.data.theme.files.nodes) {
    const name = n.filename.replace(/[\/]/g, "__");
    fs.writeFileSync(outDir + "/" + name, n.body.content, "utf8");
    console.log(name, n.body.content.length);
  }
  console.log("theme", j.data.theme.name, j.data.theme.role);
})();
