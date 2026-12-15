const fs=require("fs");
const dir="stores/tz10ag-fj/data/home-1to1"; fs.mkdirSync(dir,{recursive:true});
(async()=>{
 for(const [name,url] of [["bdzuml-md","https://bdzuml.com/"],["bdzuml-html","https://bdzuml.com/"]]){
  const h={"X-No-Cache":"true"};
  if(name.endsWith("html")) h["X-Return-Format"]="html";
  const r=await fetch("https://r.jina.ai/"+url+"?cb="+Date.now(),{headers:h});
  const t=await r.text();
  fs.writeFileSync(`${dir}/${name}.txt`,t);
  console.log(name,r.status,t.length);
 }
})();
