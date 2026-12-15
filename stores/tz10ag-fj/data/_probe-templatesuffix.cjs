const fs = require("fs");
const t = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8")).access_token;
const q = `query{products(first:5,query:"handle:brightmas-smart-balcony-lights OR handle:glomyx-4k-64mp-flip-screen-digital-camera"){nodes{id handle title templateSuffix descriptionHtml status images(first:1){nodes{id altText}} variantsCount{count}}}}`;
(async () => {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST", headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": t },
    body: JSON.stringify({ query: q }),
  });
  const j = await r.json();
  if (!j.data) { console.log(JSON.stringify(j, null, 1)); return; }
  const out = j.data.products.nodes.map(p => ({ id: p.id, handle: p.handle, title: p.title, status: p.status, templateSuffix: p.templateSuffix, descLen: (p.descriptionHtml || "").length, descHead: (p.descriptionHtml || "").slice(0, 200), descTail: (p.descriptionHtml || "").slice(-300), images1: p.images.nodes[0], variants: p.variantsCount.count }));
  console.log(JSON.stringify(out, null, 1));
})();
