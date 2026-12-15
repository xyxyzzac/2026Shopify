const fs=require("fs");
(async()=>{
 const list=await (await fetch("http://127.0.0.1:9222/json/list")).json();
 console.log("targets",list.length);
 list.forEach(t=>console.log(t.type,"|",(t.url||"").slice(0,80),"|",t.id.slice(0,8)));
 fs.writeFileSync("stores/tz10ag-fj/data/_targets.json",JSON.stringify(list.map(t=>({type:t.type,url:t.url,id:t.id})),null,1));
})();
