const fs = require("fs");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token || raw.accessToken || Object.values(raw).find(v => typeof v === "string" && v.startsWith("shpat_"));
const shop = "tz10ag-fj";
const gql = async (q, v) => {
  const r = await fetch("https://" + shop + ".myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST",
    headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, variables: v || {} })
  });
  const j = await r.json();
  if (j.errors) console.log("GQLERR", JSON.stringify(j.errors).slice(0, 400));
  return j;
};
(async () => {
  const t = await gql("{themes(first:30){nodes{id name role updatedAt}}}");
  const nodes = t.data.themes.nodes;
  console.log("themes:");
  nodes.forEach(n => console.log("  ", n.role.padEnd(11), n.id.split("/").pop(), n.name));
  const main = nodes.find(n => n.role === "MAIN");
  const f = await gql('query($id:ID!){theme(id:$id){files(filenames:["templates/index.json"]){nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}}}}', { id: main.id });
  const body = f.data.theme.files.nodes[0].body.content || "";
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/index.json.main.json", body);
  console.log("main index bytes", body.length);
  const j = JSON.parse(body.replace(/^\/\*[\s\S]*?\*\/\s*/, ""));
  console.log("order:", JSON.stringify(j.order));
  j.order.forEach(k => {
    const s = j.sections[k];
    console.log("  ", k, "=>", s.type, "disabled=" + !!s.disabled, "blocks=" + (s.blocks ? Object.keys(s.blocks).length : 0));
  });
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
