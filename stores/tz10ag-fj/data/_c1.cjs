const fs=require("fs");
const U="https://buvoraq.com/products/buvoraq-4k-64mp-flip-screen-digital-camera-with-32gb-card-2-batteries";
(async()=>{
 fs.mkdirSync("stores/tz10ag-fj/data/cam-1to1",{recursive:true});
 for(const [name,url,hdr] of [
   ["src-md.txt","https://r.jina.ai/"+U+"?cb="+Date.now(),{"X-No-Cache":"true"}],
 ]){
   try{ const r=await fetch(url,{headers:hdr}); const t=await r.text(); fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/"+name,t); console.log(name,r.status,t.length); }catch(e){ console.log(name,"ERR",e.message); }
 }
 try{ const r=await fetch(U,{headers:{"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0 Safari/537.36","Accept-Language":"en-US,en;q=0.9"}}); const t=await r.text(); fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/src-html.txt",t); console.log("src-html",r.status,t.length); }catch(e){ console.log("src-html ERR",e.message); }
})();
