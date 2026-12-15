const http=require("http");const fs=require("fs");
const out="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/collect.jsonl";
http.createServer((req,res)=>{
  let b="";req.on("data",c=>b+=c);req.on("end",()=>{
    fs.appendFileSync(out,b+"\n");
    console.log("GOT",req.method,req.url,b.length);
    res.writeHead(200,{"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"*"});res.end("ok");
  });
}).listen(8799,()=>console.log("listening 8799"));
