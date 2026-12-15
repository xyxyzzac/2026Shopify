const fs = require("fs");
const path = require("path");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token;
const API = "https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json";
const DIR = "stores/tz10ag-fj/素材/产出/home-2026-11-28/deliver";
const OUT = "stores/tz10ag-fj/data/ops-8h/home-uploads.json";

const gql = async (q, v) => {
  const r = await fetch(API, { method: "POST", headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" }, body: JSON.stringify({ query: q, variables: v || {} }) });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 500));
  return j.data;
};

const files = fs.readdirSync(DIR).filter(f => /\.jpe?g$/i.test(f)).sort();

(async () => {
  const results = [];
  for (const f of files) {
    const full = path.join(DIR, f);
    const buf = fs.readFileSync(full);
    const d = await gql(`mutation($input:[StagedUploadInput!]!){stagedUploadsCreate(input:$input){stagedTargets{url parameters{name value}} userErrors{field message}}}`, {
      input: [{ filename: f, mimeType: "image/jpeg", resource: "IMAGE", fileSize: String(buf.length), httpMethod: "POST" }]
    });
    const t = d.stagedUploadsCreate.stagedTargets[0];
    if (!t) { results.push({ file: f, error: "no staged target", ue: d.stagedUploadsCreate.userErrors }); continue; }
    const form = new FormData();
    for (const p of t.parameters) form.append(p.name, p.value);
    form.append("file", new Blob([buf], { type: "image/jpeg" }), f);
    const up = await fetch(t.url, { method: "POST", body: form });
    if (up.status !== 201 && up.status !== 200 && up.status !== 204) {
      results.push({ file: f, error: "upload status " + up.status, body: (await up.text()).slice(0, 200) });
      continue;
    }
    const resourceUrl = t.parameters.find(p => p.name === "key") ? t.url + "/" + t.parameters.find(p => p.name === "key").value : t.url;
    const fc = await gql(`mutation($files:[FileCreateInput!]!){fileCreate(files:$files){files{id fileStatus} userErrors{field message}}}`, {
      files: [{ originalSource: resourceUrl, contentType: "IMAGE", alt: "" }]
    });
    const created = fc.fileCreate.files && fc.fileCreate.files[0];
    results.push({ file: f, id: created && created.id, status: created && created.fileStatus, ue: fc.fileCreate.userErrors, bytes: buf.length });
    fs.writeFileSync(OUT, JSON.stringify(results, null, 1));
    console.log(f, created && created.id, created && created.fileStatus, JSON.stringify(fc.fileCreate.userErrors));
  }
  // resolve urls
  const ids = results.filter(r => r.id).map(r => r.id);
  for (let i = 0; i < 6; i++) {
    const d = await gql(`query($ids:[ID!]!){nodes(ids:$ids){... on MediaImage{id image{url width height}}}}`, { ids });
    const map = {};
    for (const n of d.nodes) if (n && n.image) map[n.id] = n.image;
    let ready = 0;
    for (const r of results) {
      if (r.id && map[r.id]) { r.url = map[r.id].url; r.w = map[r.id].width; r.h = map[r.id].height; ready++; }
    }
    fs.writeFileSync(OUT, JSON.stringify(results, null, 1));
    console.log("attempt", i, "resolved", ready + "/" + results.length);
    if (ready === results.length) break;
    await new Promise(r => setTimeout(r, 3000));
  }
  console.log("DONE", results.map(r => r.file + " => " + (r.url || "NOURL")).join("\n"));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
