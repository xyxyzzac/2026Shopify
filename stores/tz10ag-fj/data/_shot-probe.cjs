const fs=require("fs");
const race=(p,ms,label)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout "+label)),ms))]);
(async()=>{
const list=await (await fetch("http://127.0.0.1:9222/json/list")).json();
const tabs=list.filter(t=>t.type==="page"&&/glomyx\.com/.test(t.url));
for(const tab of tabs){
  console.log("== tab", tab.id, tab.url.slice(0,60));
  let ws;
  try{
    ws=new WebSocket(tab.webSocketDebuggerUrl);
    let id=0; const pend=new Map();
    ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id&&pend.has(m.id)){const p=pend.get(m.id);pend.delete(m.id);m.error?p.rej(new Error(JSON.stringify(m.error))):p.res(m.result);}};
    const send=(m,p={})=>new Promise((res,rej)=>{const i=++id;pend.set(i,{res,rej});ws.send(JSON.stringify({id:i,method:m,params:p}));});
    await race(new Promise((res,rej)=>{ws.onopen=res;ws.onerror=()=>rej(new Error("ws fail"));}),5000,"open");
    try{ const v=await race(send("Runtime.evaluate",{expression:"1+1",returnByValue:true}),5000,"eval"); console.log("  eval ok", JSON.stringify(v.result)); }catch(e){ console.log("  eval", e.message); }
    try{ const s=await race(send("Page.captureScreenshot",{format:"png"}),12000,"shot"); const f="stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1/probe-"+tab.id.slice(0,8)+".png"; fs.writeFileSync(f,Buffer.from(s.data,"base64")); console.log("  shot ok bytes", fs.statSync(f).size, f); }catch(e){ console.log("  shot", e.message); }
    ws.close();
  }catch(e){ console.log("  ERR", e.message); try{ws&&ws.close();}catch(_){} }
}
process.exit(0);
})();
