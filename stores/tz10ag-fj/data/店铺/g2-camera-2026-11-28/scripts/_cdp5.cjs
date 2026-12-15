const fs=require("fs");
const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
const SRC="https://buvoraq.com/products/buvoraq-4k-64mp-flip-screen-digital-camera-with-32gb-card-2-batteries";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const v=await (await fetch("http://127.0.0.1:9222/json/version")).json();
 const ws=new WebSocket(v.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=()=>rej(new Error("ws"));setTimeout(()=>rej(new Error("open timeout")),10000);});
 let id=0;const pend=new Map();const reqIds=[];
 ws.onmessage=m=>{const d=JSON.parse(m.data);
  if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id);}
  if(d.method==="Network.requestWillBeSent"&&/comment|review/i.test(d.params.request.url)){reqIds.push({rid:d.params.requestId,url:d.params.request.url,method:d.params.request.method});}
 };
 const send=(method,params,sessionId)=>new Promise((res,rej)=>{const i=++id;pend.set(i,res);const o={id:i,method,params:params||{}};if(sessionId)o.sessionId=sessionId;ws.send(JSON.stringify(o));setTimeout(()=>{if(pend.has(i)){pend.delete(i);rej(new Error("timeout "+method));}},20000);});
 const t=await send("Target.createTarget",{url:"about:blank"});
 const tid=t.result.targetId;
 const a=await send("Target.attachToTarget",{targetId:tid,flatten:true});
 const sid=a.result.sessionId;
 await send("Network.enable",{},sid);
 await send("Page.enable",{},sid);
 await send("Emulation.setDeviceMetricsOverride",{width:1440,height:14000,deviceScaleFactor:1,mobile:false},sid);
 await send("Page.navigate",{url:SRC},sid);
 await sleep(18000);
 console.log("comment reqs",reqIds.length);
 reqIds.forEach(r=>console.log(r.method,r.url.slice(0,160)));
 for(const r of reqIds.filter(x=>/query\/list|query\/summary/.test(x.url))){
   try{
     const b=await send("Network.getResponseBody",{requestId:r.rid},sid);
     const txt=b.result&&b.result.body||"";
     fs.writeFileSync(dir+"raw-"+r.url.replace(/[^a-z0-9]/gi,"_").slice(-60)+".json",txt);
     console.log("BODY",r.url.slice(-60),txt.length,txt.slice(0,300));
   }catch(e){console.log("bodyERR",e.message);}
 }
 ws.close();process.exit(0);
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
