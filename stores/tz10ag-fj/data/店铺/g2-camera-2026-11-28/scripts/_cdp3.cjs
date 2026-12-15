const fs=require("fs");
const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
const SRC="https://buvoraq.com/products/buvoraq-4k-64mp-flip-screen-digital-camera-with-32gb-card-2-batteries";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const v=await (await fetch("http://127.0.0.1:9222/json/version")).json();
 const ws=new WebSocket(v.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=()=>rej(new Error("ws"));setTimeout(()=>rej(new Error("open timeout")),10000);});
 let id=0;const pend=new Map();const reqs=[];
 ws.onmessage=m=>{const d=JSON.parse(m.data);
   if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id);}
   if(d.method==="Network.requestWillBeSent"){reqs.push({url:d.params.request.url,method:d.params.request.method,headers:d.params.request.headers});}
 };
 const send=(method,params,sessionId)=>new Promise((res,rej)=>{const i=++id;pend.set(i,res);const o={id:i,method,params:params||{}};if(sessionId)o.sessionId=sessionId;ws.send(JSON.stringify(o));setTimeout(()=>{if(pend.has(i)){pend.delete(i);rej(new Error("timeout "+method));}},20000);});
 const t=await send("Target.createTarget",{url:"about:blank"});
 const tid=t.result.targetId;
 const a=await send("Target.attachToTarget",{targetId:tid,flatten:true});
 const sid=a.result.sessionId;
 await send("Network.enable",{},sid);
 await send("Page.enable",{},sid);
 await send("Page.navigate",{url:SRC},sid);
 await sleep(14000);
 const hit=reqs.filter(r=>/comment|review|api/i.test(r.url));
 console.log("total reqs",reqs.length,"comment-ish",hit.length);
 const uniq=[...new Set(hit.map(h=>h.method+" "+h.url))];
 uniq.slice(0,60).forEach(u=>console.log(u));
 fs.writeFileSync(dir+"cdp-network.json",JSON.stringify(hit,null,1));
 ws.close();process.exit(0);
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
