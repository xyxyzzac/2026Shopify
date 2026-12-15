const fs=require("fs");
const t=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/product.1to1cam.json","utf8"));
const g=t.sections["main-product"].blocks["group_product_rjwCiM"];
const all=g.blocks["custom_liquid_details"].settings.liquid+g.blocks["custom_liquid_priceLine"].settings.liquid;
const c=s=>all.split(s).length-1;
console.log(JSON.stringify({euro29_entity:c("&euro;29.00"),euro29_plain:c("€29.00"),damaged:/damaged|DoA|arrived/i.test(all),broken:/broken|defect/i.test(all)}));
const ship=fs.readFileSync("stores/tz10ag-fj/data/policy-refund.txt","utf8");
const i=ship.indexOf("7 days of delivery");
console.log("POLICY_DAMAGED:",JSON.stringify(ship.slice(Math.max(0,i-420),i+120)));
