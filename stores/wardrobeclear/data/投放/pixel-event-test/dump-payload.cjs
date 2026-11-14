
const fs=require("node:fs");
const p="stores/wardrobeclear/data/投放/pixel-event-test/cdp-network-trace.json";
const ev=JSON.parse(fs.readFileSync(p,"utf8"));
const tk=ev.requests.filter(r=>/analytics\.tiktok\.com\/api\/v2\/shopify_pixel/.test(r.url));
const keep=tk.filter(r=>{try{const d=JSON.parse(r.postData);return ["ViewContent","AddToCart","InitiateCheckout","Pageview"].includes(d.event);}catch{return false;}});
const out={};
for(const r of keep){
  const d=JSON.parse(r.postData);
  const key=d.event+"@"+r.ts;
  out[key]={
    ts:r.ts, status:r.status, url:r.url.slice(0,120),
    event:d.event, event_id:d.event_id, message_id:d.message_id,
    properties:d.properties, partner:d.partner, signal_diagnostic_labels:d.signal_diagnostic_labels,
    _inspection:d._inspection,
    context_user:d.context && d.context.user, context_ad:d.context && d.context.ad,
    context_device:d.context && d.context.device, context_library:d.context && d.context.library,
    context_page:d.context && d.context.page,
    session_id:d.session_id,
  };
}
fs.writeFileSync("stores/wardrobeclear/data/投放/pixel-event-test/event-payload-evidence.json", JSON.stringify(out,null,1));
console.log("wrote event-payload-evidence.json, events="+Object.keys(out).length);
for(const [k,v] of Object.entries(out)){
  console.log("\n=== "+k+" ===");
  console.log("properties: "+JSON.stringify(v.properties));
  console.log("signal_diagnostic_labels: "+JSON.stringify(v.signal_diagnostic_labels));
  console.log("_inspection: "+JSON.stringify(v._inspection).slice(0,600));
  console.log("context_user: "+JSON.stringify(v.context_user));
  console.log("context_ad: "+JSON.stringify(v.context_ad));
  console.log("partner: "+JSON.stringify(v.partner));
}
