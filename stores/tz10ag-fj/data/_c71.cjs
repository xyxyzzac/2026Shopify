const fs = require("fs");
const tpl = JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/product.1to1cam.json", "utf8"));
const g = tpl.sections["main-product"].blocks["group_product_rjwCiM"];
const d = g.blocks["custom_liquid_details"].settings.liquid;
const fs1 = g.blocks["custom_liquid_priceLine"].settings.liquid;
const all = d + fs1;
const c = (s) => all.split(s).length - 1;
const ship = fs.readFileSync("stores/tz10ag-fj/data/policy-shipping.txt", "utf8");
const ref = fs.readFileSync("stores/tz10ag-fj/data/policy-refund.txt", "utf8");
const checks = [
  ["处理 3 business days", "3 business days after payment is confirmed", ship],
  ["Europe/UK 9–13", "9&ndash;13", ship],
  ["Canada/USA/EU 9–14", "9&ndash;14", ship],
  ["AU/NZ 10–18", "10&ndash;18", ship],
  ["墨西哥中南美 15–30", "15&ndash;30", ship],
  ["其余 15–30", "15&ndash;30", ship],
  ["免运门槛 €29", "\u20ac29.00", ship],
  ["低于门槛运费 €3.99", "3.99", ship],
  ["退款 10 business days", "10 business days", ref],
  ["不寄回 5–7 business days", "5&ndash;7", ref],
  ["银行 3–5 business days", "3&ndash;5 business days", ref],
  ["破损 7 days of delivery", "7 days of delivery", ref],
];
const rows = checks.map(([label, needle, src]) => ({
  label,
  inTemplate: c(needle),
  inPolicy: (src.split(needle.replace(/&ndash;/g, "–")).length - 1) || (src.split(needle).length - 1),
}));
console.log(JSON.stringify({ rows, banned: { tenTo17: c("10–17"), twoBD: c("2 business days"), upTo7: c("up to 7") } }, null, 1));
