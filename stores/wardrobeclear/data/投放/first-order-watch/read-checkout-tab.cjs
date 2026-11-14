
(async()=>{
 const CDP="http://127.0.0.1:9222";
 const list=await (await fetch(CDP+"/json/list")).json();
 const t=list.find(x=>x.type==="page" && /测试单|checkouts|checkout/.test(x.title+" "+x.url));
 console.log("target:", JSON.stringify({id:t&&t.id,title:t&&t.title,url:t&&String(t.url).slice(0,140)}));
 if(!t){ process.exit(0); }
 const ws=new WebSocket(t.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{ws.addEventListener("open",res);ws.addEventListener("error",()=>rej(new Error("ws")));setTimeout(()=>rej(new Error("to")),10000);});
 let id=0;const pend=new Map();
 ws.addEventListener("message",e=>{let m;try{m=JSON.parse(e.data);}catch{return;}if(m.id&&pend.has(m.id)){const p=pend.get(m.id);pend.delete(m.id);m.error?p.rej(new Error(m.error.message)):p.res(m.result);}});
 const send=(method,params={})=>new Promise((res,rej)=>{const i=++id;pend.set(i,{res,rej});ws.send(JSON.stringify({id:i,method,params}));setTimeout(()=>rej(new Error("to")),15000);});
 await send("Runtime.enable");
 const r=await send("Runtime.evaluate",{expression:"(function(){var t=document.body?document.body.innerText:'';return JSON.stringify({title:document.title,url:location.href,lang:document.documentElement.lang,head:t.slice(0,600),hasTotal:/Total/i.test(t),money:(t.match(/\\$[0-9,]+\\.[0-9]{2}/g)||[]).slice(0,12)});})()",returnByValue:true});
 console.log("CHECKOUT SNAPSHOT:", r.result.value);
 process.exit(0);
})().catch(e=>{console.error("FATAL "+(e&&e.stack?e.stack:e));process.exit(1);});
