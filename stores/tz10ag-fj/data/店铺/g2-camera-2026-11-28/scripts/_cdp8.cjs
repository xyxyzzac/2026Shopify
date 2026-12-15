const fs=require("fs");
const SRC="https://buvoraq.com/products/buvoraq-4k-64mp-flip-screen-digital-camera-with-32gb-card-2-batteries";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const v=await (await fetch("http://127.0.0.1:9222/json/version")).json();
 const ws=new WebSocket(v.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=()=>rej(new Error("ws"));setTimeout(()=>rej(new Error("open timeout")),10000);});
 let id=0;const pend=new Map();
 ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id);}};
 const send=(method,params,sessionId)=>new Promise((res,rej)=>{const i=++id;pend.set(i,res);const o={id:i,method,params:params||{}};if(sessionId)o.sessionId=sessionId;ws.send(JSON.stringify(o));setTimeout(()=>{if(pend.has(i)){pend.delete(i);rej(new Error("timeout "+method));}},25000);});
 const list=await (await fetch("http://127.0.0.1:9222/json/list")).json();
 const stale=list.filter(t=>t.type==="page"&&(/buvoraq\.com/.test(t.url)||t.url===""));
 for(const s of stale){try{await send("Target.closeTarget",{targetId:s.id});console.log("closed",s.id.slice(0,8));}catch(e){console.log("closeERR",e.message);}}
 await sleep(1500);
 const t=await send("Target.createTarget",{url:"about:blank"});
 const tid=t.result.targetId;
 const a=await send("Target.attachToTarget",{targetId:tid,flatten:true});
 const sid=a.result.sessionId;
 await send("DOM.enable",{},sid);
 await send("Page.enable",{},sid);
 await send("Emulation.setDeviceMetricsOverride",{width:1440,height:12000,deviceScaleFactor:1,mobile:false},sid);
 await send("Page.navigate",{url:SRC},sid);
 await sleep(12000);
 const doc=await send("DOM.getDocument",{depth:1},sid);
 const rootId=doc.result.root.nodeId;
 const qs=await send("DOM.querySelectorAll",{nodeId:rootId,selector:".plugin-product-comment, [data-comment-source]"},sid);
 console.log("comment nodes",qs.result&&qs.result.nodeIds.length);
 const nodes=(qs.result&&qs.result.nodeIds)||[];
 for(const n of nodes.slice(0,4)){
   const h=await send("DOM.getOuterHTML",{nodeId:n},sid);
   const html=(h.result&&h.result.outerHTML)||"";
   console.log("node",n,"len",html.length);
   fs.writeFileSync("stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/comment-node-"+n+".html",html);
   console.log(html.slice(0,300));
 }
 ws.close();process.exit(0);
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
