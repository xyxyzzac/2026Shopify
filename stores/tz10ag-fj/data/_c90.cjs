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

const CUBE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>`;
const HANDS = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/></svg>`;

const NEW_CSS = [
  "#festive-balcony .fb-clear{display:block;margin-top:40px;border:0;border-radius:0;overflow:visible;background:transparent}",
  "#festive-balcony .fb-clear-media{position:relative;width:100%;overflow:hidden;background:#080b09}",
  "#festive-balcony .fb-clear-media img{width:100%;height:auto;aspect-ratio:2.35/1;object-fit:cover;object-position:center;display:block}",
  "#festive-balcony .fb-clear-pill{position:absolute;right:24px;bottom:20px;display:inline-block;background:#1f9d5c;color:#fff;font-size:14px;font-weight:700;line-height:1;letter-spacing:.01em;border-radius:999px;padding:10px 22px;box-shadow:0 4px 14px rgba(0,0,0,.18)}",
  "#festive-balcony .fb-clear-cards{display:grid;grid-template-columns:repeat(3,1fr);background:#fff;border-radius:0 0 24px 24px;overflow:hidden}",
  "#festive-balcony .fb-clear-card{padding:28px;border-left:1px solid #ece7e2}",
  "#festive-balcony .fb-clear-card:first-child{border-left:0}",
  "#festive-balcony .fb-clear-head{display:flex;align-items:center;gap:12px;margin-bottom:12px}",
  "#festive-balcony .fb-clear-head svg{width:40px;height:40px;color:#1f9d5c;flex:none}",
  "#festive-balcony .fb-clear-num{color:#1f9d5c;font-size:20px;font-weight:800;letter-spacing:.04em}",
  "#festive-balcony .fb-clear-card h3{margin:0 0 12px;font-size:22px;font-weight:800;letter-spacing:-.4px;color:#141414}",
  "#festive-balcony .fb-clear-card p{margin:0;font-size:14px;line-height:1.65;color:#6f6f6f}",
].join("\n");

const OLD_MEDIA = "@media(max-width:760px){#festive-balcony .fb-clear{grid-template-columns:1fr}#festive-balcony .fb-faq-cols{grid-template-columns:1fr}}";
const NEW_MEDIA = "@media(max-width:760px){#festive-balcony .fb-clear-media img{aspect-ratio:16/10}#festive-balcony .fb-clear-cards{grid-template-columns:1fr}#festive-balcony .fb-clear-card{border-left:0;border-top:1px solid #ece7e2}#festive-balcony .fb-clear-card:first-child{border-top:0}#festive-balcony .fb-clear-pill{right:14px;bottom:12px;padding:8px 16px;font-size:12px}#festive-balcony .fb-faq-cols{grid-template-columns:1fr}}";

function htmlBlock(imgTag) {
  const [p1, p2, p3] = [
    "This batch is brand new in original packaging. Due to product line adjustments, it is now available at clearance rates.",
    "Stored inventory continues to generate fees and occupy valuable warehouse space. Fast clearance helps reduce long-term costs.",
    "Buyers receive new goods at lower pricing, while sellers clear inventory and recover storage space.",
  ];
  const card = (n, title, icon, text) =>
    `<div class="fb-clear-card">\n<div class="fb-clear-head">${icon}<span class="fb-clear-num">${n}</span></div>\n<h3>${title}</h3>\n<p>${text}</p>\n</div>`;
  return `<div class="fb-clear">
<div class="fb-clear-media">
${imgTag}
<span class="fb-clear-pill">Limited Quantity</span>
</div>
<div class="fb-clear-cards">
${card("01", "Stock Overload", CUBE, p1)}
${card("02", "Storage Pressure", CUBE, p2)}
${card("03", "Better Value Now", HANDS, p3)}
</div>
</div>
`;
}

(async () => {
  const cur = await gql(`query{product(id:"${BM}"){templateSuffix updatedAt descriptionHtml}}`);
  const before = cur.product.descriptionHtml || "";
  const bak = "stores/tz10ag-fj/data/desc-1to1/brightmas-desc-before-clearcards-2026-11-28.html";
  fs.writeFileSync(bak, before);
  console.log("BACKUP", JSON.stringify({ path: bak, lines: before.split("\n").length, bytes: fs.statSync(bak).size, chars: before.length, suffix: cur.product.templateSuffix }));

  let h = before;
  // 1) 旧的 fb-clear 相关 CSS 行整行替换
  const lines = h.split("\n");
  const kept = [];
  let inserted = false;
  let removed = 0;
  for (const line of lines) {
    const s = line.trim();
    if (s.startsWith("#festive-balcony .fb-clear")) {
      removed++;
      if (!inserted) { kept.push(NEW_CSS); inserted = true; }
      continue;
    }
    kept.push(line);
  }
  if (!inserted) throw new Error("没找到旧 fb-clear CSS");
  h = kept.join("\n");
  // 2) 媒体查询
  const mq = h.split(OLD_MEDIA).length - 1;
  if (mq !== 1) throw new Error("media query 命中 " + mq);
  h = h.replace(OLD_MEDIA, NEW_MEDIA);
  // 3) HTML 块
  const startTag = '<div class="fb-clear">';
  const s = h.indexOf(startTag);
  const e = h.indexOf('<div class="fb-faq">', s);
  if (s < 0 || e < 0) throw new Error("找不到仓库块边界");
  const oldBlock = h.slice(s, e);
  const imgTag = (oldBlock.match(/<img[^>]*warehouse-glomyx-a-2048[^>]*>/) || [])[0];
  if (!imgTag) throw new Error("块内没找到 A 图标签");
  h = h.slice(0, s) + htmlBlock(imgTag) + h.slice(e);

  console.log("removedCssLines", removed, "| oldBlockChars", oldBlock.length);

  const w = await gql(`mutation($p:ProductUpdateInput!){productUpdate(product:$p){product{id templateSuffix updatedAt} userErrors{field message}}}`, { p: { id: BM, descriptionHtml: h } });
  console.log("UPDATE", JSON.stringify(w.productUpdate));

  const rb = await gql(`query{product(id:"${BM}"){templateSuffix updatedAt descriptionHtml}}`);
  const a = rb.product.descriptionHtml || "";
  const cs = a.indexOf('<div class="fb-clear">');
  const ce = a.indexOf('<div class="fb-faq">', cs);
  const blk = a.slice(cs, ce);
  const c = (re) => (blk.match(re) || []).length;
  const out = {
    suffix: rb.product.templateSuffix,
    updatedAt: rb.product.updatedAt,
    charsBefore: before.length,
    charsAfter: a.length,
    equalToSubmitted: a === h,
    block: {
      media: c(/fb-clear-media/g) / 2, // 容器 div + CSS 不在此块，实际出现 1 次 class 名
      imgs: c(/<img /g),
      pill: c(/fb-clear-pill/g),
      cards: c(/class="fb-clear-card"/g),
      nums: ["01", "02", "03"].filter((n) => blk.includes(`>${n}</span>`)).length,
      titles: ["Stock Overload", "Storage Pressure", "Better Value Now"].filter((t) => blk.includes(`>${t}</h3>`)).length,
      svgs: c(/<svg /g),
      p: c(/<p>/g),
      h2: c(/<h2/g),
    },
    css: {
      mediaAspect: a.includes("aspect-ratio:2.35/1"),
      cover: a.includes("object-fit:cover;object-position:center"),
      pillAbs: a.includes(".fb-clear-pill{position:absolute;right:24px;bottom:20px"),
      cards3: a.includes("grid-template-columns:repeat(3,1fr)"),
      oldCreamBar: (a.match(/fb-clear-copy/g) || []).length,
      oldGridTwoCol: (a.match(/grid-template-columns:1fr 1fr;gap:0;margin-top:40px/g) || []).length,
      oldClearMediaQuery: (a.match(/@media\(max-width:760px\)\{#festive-balcony \.fb-clear\{grid-template-columns:1fr\}/g) || []).length,
    },
    textsUnchanged: ["This batch is brand new in original packaging", "Stored inventory continues to generate fees", "Buyers receive new goods at lower pricing"].every((x) => (a.match(new RegExp(x, "g")) || []).length === 1),
  };
  console.log(JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/clearcards-readback.json", JSON.stringify(out, null, 1));
  fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/brightmas-desc-after-clearcards.html", a);
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
