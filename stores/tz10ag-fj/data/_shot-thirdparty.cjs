const fs=require("fs");
const path=require("path");
const OUT="stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1";
const pages=[["brightmas","https://glomyx.com/products/brightmas-smart-balcony-lights"],["camera","https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera"]];
(async()=>{
for(const [k,u] of pages){
  const ts=Date.now();
  const tries=[
    ["thumio","https://image.thum.io/get/width/1440/crop/1200/noanimate/"+u+"?t="+ts],
    ["mshots","https://s.wordpress.com/mshots/v1/"+encodeURIComponent(u)+"?w=1440&h=1200"],
  ];
  for(const [name,url] of tries){
    try{
      const r=await fetch(url,{redirect:"follow",headers:{"User-Agent":"Mozilla/5.0"}});
      const buf=Buffer.from(await r.arrayBuffer());
      const ct=r.headers.get("content-type")||"";
      const f=path.join(OUT,`${k}-${name}-1440.png`);
      if(r.status===200 && /image/.test(ct) && buf.length>20000){ fs.writeFileSync(f,buf); console.log(k,name,"OK",buf.length+"B",ct,f); }
      else console.log(k,name,"skip status="+r.status,"ct="+ct,"bytes="+buf.length);
    }catch(e){ console.log(k,name,"ERR",e.message); }
  }
}
})();
