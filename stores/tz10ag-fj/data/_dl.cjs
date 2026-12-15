const fs=require("fs"), path=require("path");
const OUT="stores/tz10ag-fj/data/desc-1to1/assets";
fs.mkdirSync(OUT,{recursive:true});
const t=fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/brightmas-description-final.html","utf8");
const re=/<img[^>]*src="([^"]+)"/g; let m; const srcs=[];
while((m=re.exec(t))) srcs.push(m[1].replace(/&amp;/g,"&"));
(async()=>{
 const list=[];
 for(let i=0;i<srcs.length;i++){
  const u=srcs[i];
  const ext=(new URL(u)).pathname.split(".").pop()||"png";
  const name=`desc-img-${i+1}.${ext}`;
  const r=await fetch(u,{headers:{"User-Agent":"Mozilla/5.0","Referer":"https://glomyx.com/"}});
  if(!r.ok){ console.log("FAIL",i+1,r.status,u.slice(0,80)); continue; }
  const b=Buffer.from(await r.arrayBuffer());
  fs.writeFileSync(path.join(OUT,name),b);
  console.log(i+1, name, b.length, r.headers.get("content-type"));
  list.push({idx:i+1,name,url:u,bytes:b.length});
 }
 fs.writeFileSync(OUT+"/download-log.json",JSON.stringify(list,null,1));
})();
