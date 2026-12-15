const fs = require("fs"), crypto = require("crypto");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token || raw.accessToken || Object.values(raw).find(v => typeof v === "string" && v.startsWith("shpat_"));
const DIR = "stores/tz10ag-fj/素材/产出/christmas-2026-11-28/deliver";
const gql = async (q, v) => {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST", headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, variables: v || {} })
  });
  const j = await r.json();
  if (j.errors) console.log("GQLERR", JSON.stringify(j.errors).slice(0, 300));
  return j;
};
const sha = b => crypto.createHash("sha256").update(b).digest("hex").slice(0, 16);
(async () => {
  const p = await gql('{product(id:"gid://shopify/Product/15521513701464"){media(first:30){nodes{id mediaContentType ... on MediaImage{image{url width height}}}} descriptionHtml title}}');
  const media = p.data.product.media.nodes;
  const desc = p.data.product.descriptionHtml;
  console.log("media count", media.length, "| desc chars", desc.length, "| cdn links", (desc.match(/cdn\.shopify\.com[^"']*/g) || []).length);
  const local = fs.readdirSync(DIR).filter(f => f.startsWith("gallery-")).sort();
  const localHash = {};
  for (const f of local) localHash[f] = sha(fs.readFileSync(DIR + "/" + f));
  const remote = [];
  for (const m of media) {
    if (!m.image) continue;
    const r = await fetch(m.image.url);
    const b = Buffer.from(await r.arrayBuffer());
    remote.push({ url: m.image.url.split("/").pop().split("?")[0], sha16: sha(b), bytes: b.length });
  }
  console.log("remote:", JSON.stringify(remote, null, 1));
  console.log("local:", JSON.stringify(localHash, null, 1));
  const remoteSet = new Set(remote.map(r => r.sha16));
  const missing = Object.entries(localHash).filter(([f, h]) => !remoteSet.has(h)).map(([f]) => f);
  console.log("gallery files NOT present in media:", JSON.stringify(missing));
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/christmas-media-compare.json", JSON.stringify({ media, remote, localHash, missing }, null, 1));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
