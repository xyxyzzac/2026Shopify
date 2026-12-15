const t=Date.now();
(async()=>{
 const v=await (await fetch("http://127.0.0.1:9222/json/version")).json();
 console.log("browser ws:",v.webSocketDebuggerUrl);
 const ws=new WebSocket(v.webSocketDebuggerUrl);
 const done=new Promise((res,rej)=>{ws.onopen=()=>res("open");ws.onerror=e=>rej(new Error("ws error"));setTimeout(()=>rej(new Error("open timeout")),10000);});
 ws.onmessage=(m)=>{console.log("MSG",String(m.data).slice(0,200));};
 try{ await done; console.log("connected in",Date.now()-t,"ms"); }catch(e){ console.log("CONNECT_FAIL",e.message,Date.now()-t); process.exit(0); }
 ws.send(JSON.stringify({id:1,method:"Target.getTargets"}));
 setTimeout(()=>{console.log("no reply, exit");process.exit(0);},12000);
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
