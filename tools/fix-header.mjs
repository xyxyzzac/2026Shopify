import fs from "node:fs";

const p = "D:/tiktok-dtc/theme-fix/sections/header-group.json";
let t = fs.readFileSync(p, "utf8");

const html =
  '<span class="hdt-inline-flex hdt-text-base hdt-font-medium" style="color: rgb(var(--color-foreground));border-bottom: solid 1px rgb(var(--color-foreground));margin-bottom: 11px;"><a href="/pages/contact">Need help?</a></span>' +
  '<span class="hdt-flex hdt-flex-col hdt-text-base hdt-font-normal" style="line-height: 24px;">' +
  "<span>Email: <b>support@wardrobeclear.com</b></span>" +
  "<span>We reply within 24 hours, Mon&ndash;Fri.</span>" +
  "</span>";

const re = /"note_mobile":\s*"(?:[^"\\]|\\.)*"/;
if (!re.test(t)) throw new Error("note_mobile 未找到");
const before = t.match(re)[0];
t = t.replace(re, '"note_mobile": ' + JSON.stringify(html));
fs.writeFileSync(p, t, "utf8");

console.log(JSON.stringify({ replaced: true, beforeLen: before.length, afterLen: html.length }, null, 2));
console.log("检查残留:", /fashionshop|555-1234|demo-ecomus|Fashion Street/.test(t) ? "仍有残留" : "已清除");
