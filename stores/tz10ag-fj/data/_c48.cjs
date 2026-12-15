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

const TID = "gid://shopify/OnlineStoreTheme/189067198552";
const PID = "gid://shopify/Product/15581384867928";

(async () => {
  // A. 先看副本里的模板文件现在是什么状态（有没有被别的进程改过）
  const f = await gql(`query($id:ID!,$fn:[String!]!){theme(id:$id){files(first:5,filenames:$fn){nodes{filename size}}} node(id:$id){... on OnlineStoreTheme{id}}}`, { id: TID, fn: ["templates/product.1to1-cam.json"] });
  const tpl = await gql(`query($id:ID!,$fn:[String!]!){theme(id:$id){files(first:5,filenames:$fn){nodes{filename size body{__typename ... on OnlineStoreThemeFileBodyText{content} ... on OnlineStoreThemeFileBodyUrl{url}}}}}}`, { id: TID, fn: ["templates/product.1to1-cam.json"] });
  const node = tpl.theme.files.nodes[0];
  console.log("THEME FILE", JSON.stringify({ filename: node.filename, size: node.size }));
  const raw = node.body.content || (await (await fetch(node.body.url)).text());
  const t = JSON.parse(raw.replace(/^\/\*[\s\S]*?\*\/\s*/, ""));
  const grp = t.sections["main-product"].blocks["group_product_rjwCiM"];
  console.log("TEMPLATE order:", JSON.stringify(grp.block_order));
  console.log("TEMPLATE blocks:", Object.keys(grp.blocks).join(","));

  // B. 把 suffix 改回 1to1-cam（只传 id + templateSuffix）
  const before = await gql(`query{product(id:"${PID}"){templateSuffix updatedAt}}`);
  console.log("BEFORE", JSON.stringify(before.product));
  const up = await gql(
    `mutation($p:ProductUpdateInput!){productUpdate(product:$p){product{id templateSuffix updatedAt} userErrors{field message}}}`,
    { p: { id: PID, templateSuffix: "1to1-cam" } }
  );
  console.log("MUTATION", JSON.stringify(up.productUpdate));
  const after = await gql(`query{product(id:"${PID}"){templateSuffix updatedAt descriptionHtml
    variants(first:5){nodes{sku price compareAtPrice inventoryQuantity}}}}`);
  const h = after.product.descriptionHtml || "";
  const out = {
    suffix: after.product.templateSuffix,
    updatedAt: after.product.updatedAt,
    descChars: h.length,
    descHasShipSection: h.includes("Shipping &amp; Returns"),
    descHasKeyFeatures: h.includes("Key features"),
    variants: after.product.variants.nodes,
    templateOrder: grp.block_order,
  };
  console.log("AFTER", JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/suffix-restore.json", JSON.stringify(out, null, 1));
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
