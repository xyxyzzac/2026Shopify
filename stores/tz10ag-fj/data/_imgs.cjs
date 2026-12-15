const fs=require("fs");
const t=fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/brightmas-description-final.html","utf8");
const re=/<img[^>]*src="([^"]+)"/g; let m,i=0;
const srcs=[];
while((m=re.exec(t))) srcs.push({src:m[1].replace(/&amp;/g,"&"), idx:m.index});
console.log("img count",srcs.length);
for(const s of srcs){
  let host="?"; try{ host=new URL(s.src).host; }catch(e){}
  console.log((++i)+"  "+host+"  "+s.src.slice(0,110));
}
const hosts={}; for(const s of srcs){ try{const h=new URL(s.src).host; hosts[h]=(hosts[h]||0)+1;}catch(e){} }
console.log("hosts",JSON.stringify(hosts));
