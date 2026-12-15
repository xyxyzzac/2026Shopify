const fs=require("fs");
(async()=>{
 const list=await (await fetch("http://127.0.0.1:9222/json/list")).json();
 const page=list.find(t=>t.type==="page"&&/glomyx\.com/.test(t.url||""));
 console.log("target",page&&page.url);
 const ws=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=()=>rej(new Error("ws"));setTimeout(()=>rej(new Error("open timeout")),8000);});
 let id=0;const pend=new Map();
 ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id);}};
 const send=(m,p)=>new Promise((res,rej)=>{const i=++id;pend.set(i,res);ws.send(JSON.stringify({id:i,method:m,params:p||{}}));setTimeout(()=>{if(pend.has(i)){pend.delete(i);rej(new Error("timeout "+m));}},8000);});
 const r=await send("Runtime.evaluate",{expression:"1+1",returnByValue:true});
 console.log("eval on glomyx:",JSON.stringify(r).slice(0,200));
 const t2=await send("Runtime.evaluate",{expression:"document.title",returnByValue:true});
 console.log("title:",JSON.stringify(t2).slice(0,200));
 ws.close();process.exit(0);
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
