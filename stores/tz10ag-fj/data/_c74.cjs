const fs = require("fs");
const path = require("path");
const tok = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8")).access_token;
const API = "https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json";
async function gql(query, variables) {
  const r = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": tok },
    body: JSON.stringify({ query, variables: variables || {} }),
  });
  const j = await r.json();
  if (j.errors) throw new Error("GQLERR " + JSON.stringify(j.errors).slice(0, 400));
  return j.data;
}
const BM = "gid://shopify/Product/15521516421208";
const IMG = "stores/tz10ag-fj/素材/产出/warehouse-clearance-2026-11-28/warehouse-GLOMYX-A-2048.jpg";

(async () => {
  // 1) 备份
  const cur = await gql(`query{product(id:"${BM}"){templateSuffix updatedAt descriptionHtml}}`);
  const before = cur.product.descriptionHtml || "";
  const bakPath = "stores/tz10ag-fj/data/desc-1to1/brightmas-desc-before-warehouse-2026-11-28.html";
  fs.writeFileSync(bakPath, before);
  const bakLines = before.split("\n").length;
  const bakBytes = fs.statSync(bakPath).size;
  console.log("BACKUP", JSON.stringify({ path: bakPath, lines: bakLines, bytes: bakBytes, chars: before.length, suffix: cur.product.templateSuffix }));

  // 2) 上传 A 到 Files
  const buf = fs.readFileSync(IMG);
  const filename = "warehouse-glomyx-a-2048.jpg";
  const st = await gql(`mutation($input:[StagedUploadInput!]!){stagedUploadsCreate(input:$input){stagedTargets{url resourceUrl parameters{name value}} userErrors{field message}}}`,
    { input: [{ filename, mimeType: "image/jpeg", resource: "IMAGE", httpMethod: "POST", fileSize: String(buf.length) }] });
  if (st.stagedUploadsCreate.userErrors.length) throw new Error("staged " + JSON.stringify(st.stagedUploadsCreate.userErrors));
  const t = st.stagedUploadsCreate.stagedTargets[0];
  const form = new FormData();
  for (const p of t.parameters) form.append(p.name, p.value);
  form.append("file", new Blob([buf], { type: "image/jpeg" }), filename);
  const up = await fetch(t.url, { method: "POST", body: form });
  console.log("STAGED_POST", up.status, t.resourceUrl.slice(0, 90));

  const fc = await gql(`mutation($files:[FileCreateInput!]!){fileCreate(files:$files){files{id fileStatus} userErrors{field message}}}`,
    { files: [{ originalSource: t.resourceUrl, contentType: "IMAGE", alt: "Glomyx warehouse clearance" }] });
  if (fc.fileCreate.userErrors.length) throw new Error("fileCreate " + JSON.stringify(fc.fileCreate.userErrors));
  const fileId = fc.fileCreate.files[0].id;
  let url = null;
  for (let i = 0; i < 12; i++) {
    await new Promise((r) => setTimeout(r, 2500));
    const q = await gql(`query($ids:[ID!]!){nodes(ids:$ids){... on MediaImage{id fileStatus image{url width height}}}}`, { ids: [fileId] });
    const n = q.nodes[0];
    if (n && n.image && n.image.url) { url = n.image.url; console.log("FILE_READY", JSON.stringify({ fileStatus: n.fileStatus, w: n.image.width, h: n.image.height, url })); break; }
    console.log("waiting", i, n && n.fileStatus);
  }
  if (!url) throw new Error("file url 未就绪");
  fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/warehouse-a-upload.json", JSON.stringify({ fileId, url, bytes: buf.length }, null, 1));

  // 3) 只替换那张图的 src
  const oldTag = /<img src="https:\/\/cdn\.shopify\.com\/[^"]*desc-img-6\.png[^"]*" alt="Glomyx warehouse clearance"[^>]*>/;
  const m = before.match(oldTag);
  if (!m) throw new Error("找不到仓库图标签");
  const old = m[0];
  const newTag = old.replace(/src="[^"]*"/, `src="${url}"`);
  const after = before.replace(oldTag, newTag);
  console.log("OLD", old);
  console.log("NEW", newTag);

  const w = await gql(`mutation($p:ProductUpdateInput!){productUpdate(product:$p){product{id templateSuffix updatedAt} userErrors{field message}}}`, { p: { id: BM, descriptionHtml: after } });
  console.log("UPDATE", JSON.stringify(w.productUpdate));

  // 4) 回读
  const rb = await gql(`query{product(id:"${BM}"){templateSuffix updatedAt descriptionHtml}}`);
  const h = rb.product.descriptionHtml || "";
  const c = (s) => h.split(s).length - 1;
  const out = {
    suffix: rb.product.templateSuffix,
    updatedAt: rb.product.updatedAt,
    charsBefore: before.length,
    charsAfter: h.length,
    equalToSubmitted: h === after,
    newUrlHits: c(url),
    oldDescImg6Hits: c("desc-img-6.png"),
    myshoplineHits: c("img-va.myshopline.com"),
    cdnHits: (h.match(/cdn\.shopify\.com/g) || []).length,
    imgsCount: (h.match(/<img /g) || []).length,
    altWarehouse: c('alt="Glomyx warehouse clearance"'),
    widthHeightLeft: c('width="2048" height="2048"'),
    otherImgsIntact: [1, 2, 3, 4, 5, 7, 8].every((i) => h.includes(`desc-img-${i}.`) || h.includes(`${i === 7 ? "emma-720" : i === 8 ? "lucas-720" : "desc-img-" + i}`)),
  };
  const head = await fetch(url, { method: "GET" });
  out.head = { status: head.status, contentType: head.headers.get("content-type"), bytes: Number(head.headers.get("content-length") || 0) };
  console.log(JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/warehouse-swap-readback.json", JSON.stringify(out, null, 1));
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
