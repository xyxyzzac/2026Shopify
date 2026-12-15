const fs = require("fs");
const path = "stores/tz10ag-fj/data/cam-1to1/";
const src = fs.readFileSync(path + "camera-desc-1to1.html", "utf8").split(/\r?\n/);

// 源页把 Shipping & Returns / Secure payment 放在买区折叠项里（我们已在主题里做成 details），
// 描述里这两段是重复，按 1:1 删除：第 95-111 行（1-based），删前删后各留空行分隔。
const start = 95 - 1;
const end = 111 - 1;
const removed = src.slice(start, end + 1);
if (!removed[0].includes("Shipping &amp; Returns")) throw new Error("删除起点不对: " + removed[0]);
if (!removed[removed.length - 1].includes("never stored on our servers")) throw new Error("删除终点不对: " + removed[removed.length - 1]);

const out = src.slice(0, start).concat(src.slice(end + 1));
const html = out.join("\n").replace(/\n{3,}/g, "\n\n");

fs.writeFileSync(path + "camera-desc-1to1-v2.html", html);
fs.writeFileSync(path + "camera-desc-removed-block.html", removed.join("\n"));

const checks = {
  chars: html.length,
  hasShipSectionInDesc: html.includes("<h3>Shipping &amp; Returns</h3>"),
  hasSecureSectionInDesc: html.includes("<h3>Secure payments</h3>"),
  keepsKeyFeatures: html.includes("Key features"),
  keepsAccessoryGuide: html.includes("Color &amp; Accessory Guide"),
  keepsCare: html.includes("Need help with an order?"),
  imgs: (html.match(/<img /g) || []).length,
  myshopline: (html.match(/myshopline/g) || []).length,
  buvoraq: (html.match(/buvoraq/gi) || []).length,
};
console.log(JSON.stringify(checks, null, 1));
