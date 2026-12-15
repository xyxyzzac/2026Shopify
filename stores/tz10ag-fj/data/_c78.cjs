const fs = require("fs");
const tok = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8")).access_token;
const API = "https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json";
async function gql(q, v) {
  const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": tok }, body: JSON.stringify({ query: q, variables: v || {} }) });
  const j = await r.json();
  if (j.errors) throw new Error("GQLERR " + JSON.stringify(j.errors).slice(0, 400));
  return j.data;
}
const BM = "gid://shopify/Product/15521516421208";
(async () => {
  const cur = await gql(`query{product(id:"${BM}"){templateSuffix updatedAt descriptionHtml}}`);
  const before = cur.product.descriptionHtml || "";
  const bak = "stores/tz10ag-fj/data/desc-1to1/brightmas-desc-before-clearstack-2026-11-28.html";
  fs.writeFileSync(bak, before);
  console.log("BACKUP", JSON.stringify({ path: bak, lines: before.split("\n").length, bytes: fs.statSync(bak).size, chars: before.length, suffix: cur.product.templateSuffix }));

  let h = before;
  const rep = (from, to, name) => {
    const n = h.split(from).length - 1;
    if (n !== 1) throw new Error(`${name} 命中 ${n} 次（应为 1）`);
    h = h.replace(from, to);
  };
  // 1) CSS：两栏卡片 → 通栏堆叠
  rep(
    "#festive-balcony .fb-clear{display:grid;grid-template-columns:1fr 1fr;gap:0;margin-top:40px;border:1px solid #e8d8bc;border-radius:24px;overflow:hidden;background:#fbf4e6}",
    "#festive-balcony .fb-clear{display:grid;grid-template-columns:1fr;gap:0;margin-top:40px;border:0;border-radius:0;overflow:visible;background:transparent}",
    "fb-clear 容器规则"
  );
  // 2) 图片：cover → contain
  rep(
    "#festive-balcony .fb-clear img{width:100%;height:100%;object-fit:cover;aspect-ratio:1/1;background:#080b09;display:block}",
    "#festive-balcony .fb-clear img{width:100%;height:auto;object-fit:contain;aspect-ratio:1/1;background:#080b09;display:block}",
    "fb-clear 图片规则"
  );
  // 3) 文字区：去掉卡片内 padding，改通栏堆叠
  rep(
    "#festive-balcony .fb-clear-copy{padding:36px 30px;display:flex;flex-direction:column;justify-content:center;gap:12px}",
    "#festive-balcony .fb-clear-copy{padding:28px 0 0;display:flex;flex-direction:column;justify-content:flex-start;gap:12px}",
    "fb-clear-copy 规则"
  );
  // 4) 删掉多余标题
  rep("\n<h2>Warehouse Clearance</h2>", "", "Warehouse Clearance 标题");

  const w = await gql(`mutation($p:ProductUpdateInput!){productUpdate(product:$p){product{id templateSuffix updatedAt} userErrors{field message}}}`, { p: { id: BM, descriptionHtml: h } });
  console.log("UPDATE", JSON.stringify(w.productUpdate));

  const rb = await gql(`query{product(id:"${BM}"){templateSuffix updatedAt descriptionHtml}}`);
  const a = rb.product.descriptionHtml || "";
  const c = (s) => a.split(s).length - 1;
  const clearStart = a.indexOf('class="fb-clear"');
  const clearEnd = a.indexOf("fb-faq", clearStart);
  const block = a.slice(clearStart, clearEnd);
  const out = {
    suffix: rb.product.templateSuffix,
    updatedAt: rb.product.updatedAt,
    charsBefore: before.length,
    charsAfter: a.length,
    equalToSubmitted: a === h,
    inClearBlock: {
      h2Warehouse: (block.match(/<h2>Warehouse Clearance<\/h2>/g) || []).length,
      h2Any: (block.match(/<h2/g) || []).length,
      img: (block.match(/<img /g) || []).length,
      imgNewCdn: (block.match(/warehouse-glomyx-a-2048\.jpg/g) || []).length,
      pill: (block.match(/Limited Quantity/g) || []).length,
      p: (block.match(/<p>/g) || []).length,
    },
    cssCheck: {
      oneCol: a.includes("grid-template-columns:1fr;gap:0;margin-top:40px;border:0;border-radius:0;overflow:visible;background:transparent"),
      contain: a.includes("object-fit:contain;aspect-ratio:1/1"),
      oldTwoCol: (a.match(/grid-template-columns:1fr 1fr;gap:0;margin-top:40px/g) || []).length,
      oldBorder: (a.match(/border:1px solid #e8d8bc;border-radius:24px;overflow:hidden/g) || []).length,
    },
    threeParas: c("This batch is brand new in original packaging") === 1 && c("Stored inventory continues to generate fees") === 1 && c("Buyers receive new goods at lower pricing") === 1,
    myshopline: c("myshopline"),
  };
  console.log(JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/clearstack-readback.json", JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/brightmas-desc-after-clearstack.html", a);
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
