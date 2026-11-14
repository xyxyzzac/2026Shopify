
(async()=>{
 const CDP="http://127.0.0.1:9222";
 const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
 const tab=await (await fetch(CDP+"/json/new?about:blank",{method:"PUT"})).json();
 const ws=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{ws.addEventListener("open",res);ws.addEventListener("error",()=>rej(new Error("ws")));setTimeout(()=>rej(new Error("to")),10000);});
 let id=0;const pend=new Map();
 ws.addEventListener("message",e=>{let m;try{m=JSON.parse(e.data);}catch{return;}if(m.id&&pend.has(m.id)){const p=pend.get(m.id);pend.delete(m.id);m.error?p.rej(new Error(m.error.message)):p.res(m.result);}});
 const send=(method,params={})=>new Promise((res,rej)=>{const i=++id;pend.set(i,{res,rej});ws.send(JSON.stringify({id:i,method,params}));setTimeout(()=>rej(new Error("to")),15000);});
 await send("Page.enable");await send("Runtime.enable");
 await send("Page.navigate",{url:"https://wardrobeclear.com/checkout"});
 await sleep(14000);
 const href=await send("Runtime.evaluate",{expression:"location.href",returnByValue:true});
 console.log("checkout:", href.result && href.result.value);
 try{ await fetch(CDP+"/json/close/"+tab.id); }catch(e){}
 process.exit(0);
})().catch(e=>{console.error("FATAL "+e.message);process.exit(1);});
