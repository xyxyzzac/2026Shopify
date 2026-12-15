const fs=require("fs");const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
(async()=>{
 const v=await (await fetch("http://127.0.0.1:9222/json/version")).json();
 const ws=new WebSocket(v.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=()=>rej(new Error("ws"));setTimeout(()=>rej(new Error("open timeout")),10000);});
 let id=0;const pend=new Map();
 ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id);}};
 const send=(method,params)=>new Promise((res,rej)=>{const i=++id;pend.set(i,res);ws.send(JSON.stringify({id:i,method,params:params||{}}));setTimeout(()=>{if(pend.has(i)){pend.delete(i);rej(new Error("timeout "+method));}},15000);});
 const c=await send("Network.getAllCookies");
 const all=(c.result&&c.result.cookies)||[];
 const rel=all.filter(x=>/buvoraq/.test(x.domain));
 console.log("cookies total",all.length,"buvoraq",rel.length);
 rel.forEach(x=>console.log(x.name,"|",x.domain,"|",String(x.value).slice(0,25)+"...","| expires",x.expires));
 fs.writeFileSync(dir+"cf-cookies.json",JSON.stringify(rel.map(x=>({name:x.name,domain:x.domain,value:x.value})),null,1));
 ws.close();process.exit(0);
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
