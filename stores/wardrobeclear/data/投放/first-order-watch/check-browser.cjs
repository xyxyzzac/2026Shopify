
(async()=>{
  const v=await (await fetch("http://127.0.0.1:9222/json/version")).json();
  const bw=v.webSocketDebuggerUrl;
  const ws=new WebSocket(bw);
  await new Promise((res,rej)=>{ws.addEventListener("open",res);ws.addEventListener("error",()=>rej(new Error("ws")));setTimeout(()=>rej(new Error("to")),10000);});
  let id=0; const pend=new Map();
  ws.addEventListener("message",e=>{let m;try{m=JSON.parse(e.data);}catch{return;}if(m.id&&pend.has(m.id)){const p=pend.get(m.id);pend.delete(m.id);m.error?p.rej(new Error(m.error.message)):p.res(m.result);}});
  const send=(method,params={})=>new Promise((res,rej)=>{const i=++id;pend.set(i,{res,rej});ws.send(JSON.stringify({id:i,method,params}));setTimeout(()=>rej(new Error("to "+method)),10000);});
  const cmd=await send("Browser.getBrowserCommandLine").catch(e=>({error:e.message}));
  console.log("CMDLINE:", JSON.stringify(cmd).slice(0,1500));
  const ver=await send("Browser.getVersion").catch(e=>({error:e.message}));
  console.log("VERSION:", JSON.stringify(ver).slice(0,600));
  const tg=await send("Target.getTargets").catch(e=>({error:e.message}));
  console.log("TARGETS:", JSON.stringify((tg.targetInfos||[]).map(t=>({type:t.type,url:String(t.url).slice(0,90)})), null, 1).slice(0,2500));
  process.exit(0);
})().catch(e=>{console.error("FATAL "+(e&&e.stack?e.stack:e));process.exit(1);});
