(async()=>{
const list=await (await fetch("http://127.0.0.1:9222/json/list")).json();
for(const t of list) console.log(t.type, t.id, (t.url||"").slice(0,80));
})();
