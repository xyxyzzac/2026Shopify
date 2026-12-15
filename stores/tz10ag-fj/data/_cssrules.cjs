const fs=require("fs");
const files=["stores/tz10ag-fj/data/base.css","stores/tz10ag-fj/data/theme.css"];
for(const f of files){
  if(!fs.existsSync(f)){ console.log("missing",f); continue; }
  const css=fs.readFileSync(f,"utf8");
  const rules=css.split("}");
  const hits=rules.filter(r=>/hdt-product-info__list|hdt-price|hdt-product__price/.test(r)&&/line-through|text-decoration/.test(r));
  console.log("==",f,"matching rules",hits.length);
  for(const h of hits.slice(0,10)) console.log("  ", h.replace(/\s+/g," ").slice(0,300));
}
