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
const c = (h, s) => h.split(s).length - 1;
(async () => {
  const q = `query{bm:product(id:"gid://shopify/Product/15521516421208"){templateSuffix updatedAt descriptionHtml}
                   cam:product(id:"gid://shopify/Product/15581384867928"){templateSuffix updatedAt descriptionHtml}
                   themes(first:20){nodes{id name role}}}`;
  const d = await gql(q);
  const bm = d.bm.descriptionHtml || "";
  const cam = d.cam.descriptionHtml || "";
  const t = await gql(`query($id:ID!){theme(id:$id){files(filenames:["templates/product.1to1-cam.json"],first:1){nodes{size updatedAt body{__typename ... on OnlineStoreThemeFileBodyText{content} ... on OnlineStoreThemeFileBodyUrl{url}}}}}}`, { id: "gid://shopify/OnlineStoreTheme/189067198552" });
  const n = t.theme.files.nodes[0];
  const raw = n.body.content || (await (await fetch(n.body.url)).text());
  const p = JSON.parse(raw.replace(/^\/\*[\s\S]*?\*\/\s*/, ""));
  const g = p.sections["main-product"].blocks["group_product_rjwCiM"];
  const tplAll = JSON.stringify(g);
  const main = d.themes.nodes.find((x) => x.role === "MAIN");
  const out = {
    readAt: new Date().toISOString(),
    MAIN: { id: main.id, name: main.name },
    brightmas: {
      suffix: d.bm.templateSuffix, updatedAt: d.bm.updatedAt, chars: bm.length,
      within3: c(bm, "3 business days after payment is confirmed"), nine13: c(bm, "9–13"),
      tenTo17: c(bm, "10–17"), within2: c(bm, "2 business days"), upTo7: c(bm, "up to 7"),
      threePhrases: [c(bm, "100s of Designs"), c(bm, "More than basic lights"), c(bm, "Hundreds of individually controlled LEDs")],
      imgs: (bm.match(/<img /g) || []).length, myshopline: c(bm, "myshopline"),
    },
    camera: {
      suffix: d.cam.templateSuffix, updatedAt: d.cam.updatedAt, chars: cam.length,
      buvoraq: c(cam, "buvoraq"), myshopline: c(cam, "myshopline"), imgs: (cam.match(/<img /g) || []).length,
      hasShipHeading: c(cam, "Shipping & Returns"), hasSecure: c(cam, "Secure payment"),
    },
    camTemplate: {
      size: n.size, updatedAt: n.updatedAt,
      order: g.block_order,
      within3: c(tplAll, "3 business days after payment is confirmed"),
      nine13: c(tplAll, "9&ndash;13"), five7: c(tplAll, "5&ndash;7"), refund10: c(tplAll, "10 business days"),
      tenTo17: c(tplAll, "10–17"), within2: c(tplAll, "2 business days"), upTo7: c(tplAll, "up to 7"),
      details: (g.blocks["custom_liquid_details"].settings.liquid.match(/<summary/g) || []).length,
      freeShip: g.blocks["custom_liquid_priceLine"].settings.liquid.includes("gmx-freeship"),
    },
  };
  console.log(JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/final-lock-readback.json", JSON.stringify(out, null, 1));
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
