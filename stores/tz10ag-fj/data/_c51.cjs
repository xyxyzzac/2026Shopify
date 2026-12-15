const fs = require("fs");
const cur = fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/bm-desc-now.html", "utf8");
const good = fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/brightmas-desc-live-2026-11-28-0436.html", "utf8");

function grab(h, re) { const m = h.match(re); return m ? m[0].replace(/\s+/g, " ").slice(0, 600) : null; }

const timingRe = /Orders are processed within[^<]{0,400}/i;
const refundRe = /(If your return is approved|We process refunds within)[\s\S]{0,400}?(statement|bank to post it)\./i;

console.log("=== 现在（16,921）发货段 ===");
console.log(grab(cur, timingRe));
console.log("\n=== 现在（16,921）退款段 ===");
console.log(grab(cur, refundRe));
console.log("\n=== 04:36 版本（17,495）发货段 ===");
console.log(grab(good, timingRe));
console.log("\n=== 04:36 版本（17,495）退款段 ===");
console.log(grab(good, refundRe));

const hits = (h, s) => h.split(s).length - 1;
["We ship worldwide", "9–13 business days", "3 business days after payment is confirmed", "10–17 business days", "within 2 business days", "up to 7 business days", "10 business days"].forEach((s) => {
  console.log(s, "| now:", hits(cur, s), "| good:", hits(good, s));
});
