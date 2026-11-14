
(async()=>{
 const CDP="http://127.0.0.1:9222";
 const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
 const ver=await (await fetch(CDP+"/json/version")).json();
 const ws=new WebSocket(ver.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{ws.addEventListener("open",res);ws.addEventListener("error",()=>rej(new Error("ws")));setTimeout(()=>rej(new Error("to")),10000);});
 let id=0;const pend=new Map();const hits=[];
 const send=(method,params={},sessionId)=>new Promise((res,rej)=>{const i=++id;const msg={id:i,method,params};if(sessionId)msg.sessionId=sessionId;ws.send(JSON.stringify(msg));pend.set(i,{res,rej});setTimeout(()=>{if(pend.has(i)){pend.delete(i);rej(new Error("to "+method));}},15000);});
 ws.addEventListener("message",async e=>{let m;try{m=JSON.parse(e.data);}catch{return;}
   if(m.id&&pend.has(m.id)){const p=pend.get(m.id);pend.delete(m.id);m.error?p.rej(new Error(m.error.message)):p.res(m.result);return;}
   const meth=m.method,p=m.params||{};
   if(meth==="Target.attachedToTarget"){
     const sid=p.sessionId,type=p.targetInfo&&p.targetInfo.type,url=p.targetInfo&&p.targetInfo.url;
     console.log("attach",type,String(url).slice(0,80));
     send("Network.enable",{maxPostDataSize:262144},sid).catch(()=>{});
     send("Runtime.enable",{},sid).catch(()=>{});
     send("Page.enable",{},sid).catch(()=>{});
     send("Target.setAutoAttach",{autoAttach:true,waitForDebuggerOnStart:true,flatten:true},sid).catch(()=>{});
     send("Runtime.runIfWaitingForDebugger",{},sid).catch(()=>{});
     return;
   }
   if(meth==="Network.requestWillBeSent"){
     const u=p.request&&p.request.url||"";
     if(/tiktok/i.test(u)){ hits.push({ts:new Date().toISOString(),sid:p.sessionId,url:u.slice(0,200),post:(p.request.postData||"").slice(0,300)}); console.log("[hit]",u.slice(0,140)); }
   }
 });
 await send("Target.setDiscoverTargets",{discover:true});
 await send("Target.setAutoAttach",{autoAttach:true,waitForDebuggerOnStart:true,flatten:true});
 console.log("attached, now opening new tab");
 const tab=await (await fetch(CDP+"/json/new?about:blank",{method:"PUT"})).json();
 // drive the new tab via its own session from browser-level? use Target.attachToTarget
 const att=await send("Target.attachToTarget",{targetId:tab.id,flatten:true}).catch(e=>({error:e.message}));
 console.log("attach page:",JSON.stringify(att));
 if(att.sessionId){ await send("Page.enable",{},att.sessionId).catch(()=>{}); await send("Runtime.enable",{},att.sessionId).catch(()=>{}); await send("Network.enable",{maxPostDataSize:262144},att.sessionId).catch(()=>{}); await send("Page.navigate",{url:"https://wardrobeclear.com/?dbg="+Date.now()},att.sessionId).catch(e=>console.log("nav err",e.message)); }
 await sleep(12000);
 console.log("\nTOTAL tiktok hits="+hits.length);
 hits.forEach(h=>console.log(h.ts+" sid="+String(h.sid).slice(0,8)+" "+h.url));
 try{ await fetch(CDP+"/json/close/"+tab.id); }catch(e){}
 process.exit(0);
})().catch(e=>{console.error("FATAL "+(e&&e.stack?e.stack:e));process.exit(1);});
