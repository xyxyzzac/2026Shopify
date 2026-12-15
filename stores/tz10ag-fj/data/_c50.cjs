const fs = require("fs");
const tok = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8")).access_token;

async function gql(query, variables) {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": tok },
    body: JSON.stringify({ query, variables: variables || {} }),
  });
  const j = await r.json();
  if (j.errors) throw new Error("GQLERR " + JSON.stringify(j.errors).slice(0, 500));
  return j.data;
}

function probe(h) {
  const c = (s) => h.split(s).length - 1;
  const r = (re) => (h.match(re) || []).length;
  return {
    chars: h.length,
    within3: r(/within 3 business days/gi),
    within2: r(/within 2 business days/gi),
    tenTo17: r(/10[–-]17 business days/gi),
    upTo7: r(/up to 7 business days/gi),
    tenBusiness: r(/10 business days/gi),
    nineThirteen: r(/9[–-]13 business days/gi),
    shipH3: r(/<h3>Shipping &amp; Returns<\/h3>|<h3>Shipping & Returns<\/h3>/g),
    inBox: r(/In the box/gi),
    keyFeatures: r(/Key features/gi),
    care: r(/gmx-cam-care/g),
    imgs: r(/<img /g),
  };
}

(async () => {
  const d = await gql(`query{bm:product(id:"gid://shopify/Product/15521516421208"){templateSuffix updatedAt descriptionHtml}
    cam:product(id:"gid://shopify/Product/15581384867928"){templateSuffix updatedAt descriptionHtml}}`);
  const out = {
    brightmas: { suffix: d.bm.templateSuffix, updatedAt: d.bm.updatedAt, ...probe(d.bm.descriptionHtml || "") },
    camera: { suffix: d.cam.templateSuffix, updatedAt: d.cam.updatedAt, ...probe(d.cam.descriptionHtml || "") },
  };
  console.log(JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/state-now.json", JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/cam-desc-now.html", d.cam.descriptionHtml || "");
  fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/bm-desc-now.html", d.bm.descriptionHtml || "");
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
