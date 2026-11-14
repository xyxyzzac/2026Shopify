
const fs=require("node:fs");
const p="stores/wardrobeclear/data/投放/pixel-event-test/cdp-network-trace.json";
const ev=JSON.parse(fs.readFileSync(p,"utf8"));
console.log("generatedAt", ev.generatedAt, "total", ev.counts);
console.log("checkout:", JSON.stringify(ev.checkout,null,1));
console.log("phases:", JSON.stringify(ev.phases));
console.log("\n--- tiktok API event requests ---");
const tk=ev.requests.filter(r=>/analytics\.tiktok\.com\/api\/v2\/shopify_pixel/.test(r.url));
console.log("count", tk.length);
tk.forEach((r,i)=>{
  let d=null; try{ d=JSON.parse(r.postData); }catch(e){ d={PARSE_ERR:e.message, raw:String(r.postData).slice(0,300)}; }
  console.log("\n["+i+"] ts="+r.ts+" status="+r.status);
  console.log("   event="+d.event+" event_id="+JSON.stringify(d.event_id));
  console.log("   keys="+Object.keys(d).join(","));
  if(d.properties) console.log("   properties="+JSON.stringify(d.properties).slice(0,1200));
  if(d.context) console.log("   context.page="+JSON.stringify(d.context.page||{}).slice(0,300));
});
