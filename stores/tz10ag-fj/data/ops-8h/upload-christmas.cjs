const fs = require("fs");
const path = require("path");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token || raw.accessToken || Object.values(raw).find(v => typeof v === "string" && v.startsWith("shpat_"));
const gql = async (q, v) => {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST",
    headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, variables: v || {} })
  });
  const j = await r.json();
  if (j.errors) console.log("GQLERR", JSON.stringify(j.errors).slice(0, 400));
  return j;
};
const RAW = "stores/tz10ag-fj/素材/产出/christmas-2026-11-28/raw";
const files = ["11_557008819a60462f8a3c5fcd6ffaff91.png", "12_66e516f229ee4c8caa2184395d94795b.png", "13_72b7175ed83a4e4e8734022769762e95.png", "14_ea55ca52ae2a4f16a0745cb0db3f23dd.png"];

async function upload(name) {
  const buf = fs.readFileSync(path.join(RAW, name));
  const st = await gql('mutation($input:[StagedUploadInput!]!){stagedUploadsCreate(input:$input){stagedTargets{url resourceUrl parameters{name value}} userErrors{field message}}}',
    { input: [{ filename: name.replace(/^\d+_/, "glomyx-christmas-"), mimeType: "image/png", resource: "IMAGE", httpMethod: "POST", fileSize: String(buf.length) }] });
  const t = st.data.stagedUploadsCreate.stagedTargets[0];
  const form = new FormData();
  for (const p of t.parameters) form.append(p.name, p.value);
  form.append("file", new Blob([buf], { type: "image/png" }), name);
  const up = await fetch(t.url, { method: "POST", body: form });
  if (!up.ok) throw new Error("upload failed " + up.status + " " + (await up.text()).slice(0, 200));
  const fc = await gql('mutation($files:[FileCreateInput!]!){fileCreate(files:$files){files{id fileStatus} userErrors{field message}}}',
    { files: [{ originalSource: t.resourceUrl, contentType: "IMAGE", alt: "Glomyx Christmas LED car display" }] });
  const f = fc.data.fileCreate.files[0];
  console.log("created", name, f.id, f.fileStatus);
  return f.id;
}
(async () => {
  const ids = [];
  for (const f of files) ids.push(await upload(f));
  await new Promise(r => setTimeout(r, 6000));
  const q = await gql('query($ids:[ID!]!){nodes(ids:$ids){... on MediaImage{id fileStatus image{url width height}}}}', { ids });
  const urls = {};
  for (const n of q.data.nodes) urls[n.id] = n.image && n.image.url;
  console.log(JSON.stringify(urls, null, 1));
  // brightmas assets for support + warehouse
  const bm = await gql('{product(id:"gid://shopify/Product/15521516421208"){descriptionHtml}}');
  const d = bm.data.product.descriptionHtml;
  const grab = re => (d.match(re) || [])[1];
  const out = {
    img1: urls[ids[0]], img2: urls[ids[1]], img3: urls[ids[2]], img4: urls[ids[3]],
    warehouse: grab(/src="(https:\/\/cdn\.shopify\.com[^"]*warehouse-glomyx-a[^"]*)"/),
    emma: grab(/src="(https:\/\/cdn\.shopify\.com[^"]*emma-720[^"]*)"/),
    lucas: grab(/src="(https:\/\/cdn\.shopify\.com[^"]*lucas-720[^"]*)"/)
  };
  console.log(JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/christmas-assets.json", JSON.stringify(out, null, 1));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
