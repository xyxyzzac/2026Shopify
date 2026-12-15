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

const BM = "gid://shopify/Product/15521516421208";
const GOOD = "stores/tz10ag-fj/data/desc-1to1/brightmas-desc-live-2026-11-28-0436.html";

(async () => {
  const good = fs.readFileSync(GOOD, "utf8");
  const before = await gql(`query{product(id:"${BM}"){templateSuffix updatedAt descriptionHtml}}`);
  const h0 = before.product.descriptionHtml || "";
  fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/bm-desc-before-restore-0443.html", h0);
  console.log("BEFORE", JSON.stringify({ suffix: before.product.templateSuffix, updatedAt: before.product.updatedAt, chars: h0.length }));

  if (h0 === good) { console.log("ALREADY_EQUAL"); return; }

  const up = await gql(
    `mutation($p:ProductUpdateInput!){productUpdate(product:$p){product{id templateSuffix updatedAt} userErrors{field message}}}`,
    { p: { id: BM, descriptionHtml: good } }
  );
  console.log("UPDATE", JSON.stringify(up.productUpdate));

  const after = await gql(`query{product(id:"${BM}"){templateSuffix updatedAt descriptionHtml}}`);
  const h = after.product.descriptionHtml || "";
  const c = (s) => h.split(s).length - 1;
  const rb = {
    suffix: after.product.templateSuffix,
    updatedAt: after.product.updatedAt,
    chars: h.length,
    equalToApproved: h === good,
    within3: c("3 business days after payment is confirmed"),
    nineThirteen: c("9–13 business days"),
    tenTo17: c("10–17 business days"),
    within2: c("within 2 business days"),
    upTo7: c("up to 7 business days"),
    weShipWorldwide: c("We ship worldwide"),
    threePhrases: {
      designs: c("100s of Designs"),
      moreThanBasic: c("More than basic lights"),
      hundreds: c("Hundreds of individually controlled LEDs"),
    },
    imgs: (h.match(/<img /g) || []).length,
  };
  console.log(JSON.stringify(rb, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/bm-restore-readback.json", JSON.stringify(rb, null, 1));
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
