const fs=require("fs");
(async()=>{
 const list=await (await fetch("http://127.0.0.1:9222/json/list")).json();
 const t=list.find(x=>x.type==="page"&&/buvoraq\.com\/products/.test(x.url));
 console.log("tab",t&&t.id.slice(0,8),t&&t.url.slice(0,60));
 const ws=new WebSocket(t.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=()=>rej(new Error("ws"));setTimeout(()=>rej(new Error("open timeout")),8000);});
 let id=0;const pend=new Map();
 ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id);}};
 const send=(method,params)=>new Promise((res,rej)=>{const i=++id;pend.set(i,res);ws.send(JSON.stringify({id:i,method,params:params||{}}));setTimeout(()=>{if(pend.has(i)){pend.delete(i);rej(new Error("timeout "+method));}},15000);});
 try{
  const r=await send("Page.captureScreenshot",{format:"png"});
  const b=r.result&&r.result.data;
  console.log("shot",b?b.length:0);
  if(b){fs.writeFileSync("stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/tab-shot.png",Buffer.from(b,"base64"));console.log("saved");}
 }catch(e){console.log("shotERR",e.message);}
 try{
  const s=await send("Page.captureSnapshot",{format:"mhtml"});
  const d=s.result&&s.result.data||"";
  console.log("snapshot chars",d.length);
  if(d.length>100)fs.writeFileSync("stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/tab.mhtml",d);
 }catch(e){console.log("snapERR",e.message);}
 ws.close();process.exit(0);
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
