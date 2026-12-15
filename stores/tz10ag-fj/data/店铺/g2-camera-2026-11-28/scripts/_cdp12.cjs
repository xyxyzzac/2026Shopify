const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const v=await (await fetch("http://127.0.0.1:9222/json/version")).json();
 const ws=new WebSocket(v.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=()=>rej(new Error("ws"));setTimeout(()=>rej(new Error("open timeout")),8000);});
 let id=0;const pend=new Map();
 ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id);}};
 const send=(method,params,sessionId,to)=>new Promise((res,rej)=>{const i=++id;pend.set(i,res);const o={id:i,method,params:params||{}};if(sessionId)o.sessionId=sessionId;ws.send(JSON.stringify(o));setTimeout(()=>{if(pend.has(i)){pend.delete(i);rej(new Error("timeout "+method));}},to||6000);});
 const list=await (await fetch("http://127.0.0.1:9222/json/list")).json();
 const t=list.find(x=>x.type==="page"&&/buvoraq/.test(x.url))||list.find(x=>x.type==="page");
 const a=await send("Target.attachToTarget",{targetId:t.id,flatten:true});
 const sid=a.result.sessionId;
 for(const m of ["Runtime.runIfWaitingForDebugger","Debugger.resume"]){
   try{const r=await send(m,{},sid,5000);console.log(m,"ok",JSON.stringify(r.result||{}).slice(0,80));}catch(e){console.log(m,"ERR",e.message);}
 }
 try{const r=await send("Debugger.enable",{},sid,6000);console.log("Debugger.enable ok");await send("Debugger.resume",{},sid,5000).then(()=>console.log("resume2 ok")).catch(e=>console.log("resume2 ERR",e.message));}catch(e){console.log("Debugger.enable ERR",e.message);}
 await sleep(500);
 try{const r=await send("Runtime.evaluate",{expression:"1+1",returnByValue:true},sid,8000);console.log("EVAL",JSON.stringify(r.result||{}).slice(0,150));}catch(e){console.log("EVAL ERR",e.message);}
 ws.close();process.exit(0);
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
