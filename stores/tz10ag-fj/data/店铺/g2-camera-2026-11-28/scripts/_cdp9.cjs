const SRC="https://buvoraq.com/products/buvoraq-4k-64mp-flip-screen-digital-camera-with-32gb-card-2-batteries";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const v=await (await fetch("http://127.0.0.1:9222/json/version")).json();
 const ws=new WebSocket(v.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=()=>rej(new Error("ws"));setTimeout(()=>rej(new Error("open timeout")),10000);});
 let id=0;const pend=new Map();
 ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id);}};
 const send=(method,params)=>new Promise((res,rej)=>{const i=++id;pend.set(i,res);ws.send(JSON.stringify({id:i,method,params:params||{}}));setTimeout(()=>{if(pend.has(i)){pend.delete(i);rej(new Error("timeout "+method));}},20000);});
 const t=await send("Target.createTarget",{url:SRC});
 const tid=t.result.targetId;
 await send("Target.activateTarget",{targetId:tid});
 console.log("created+activated",tid.slice(0,8));
 await sleep(12000);
 ws.close();process.exit(0);
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
