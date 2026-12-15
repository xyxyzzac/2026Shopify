const fs=require("fs");
const SRC="https://buvoraq.com/products/buvoraq-4k-64mp-flip-screen-digital-camera-with-32gb-card-2-batteries";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const inject=`(function(){
 const rep=(o)=>fetch('http://127.0.0.1:8799/collect',{method:'POST',mode:'no-cors',headers:{'content-type':'text/plain'},body:JSON.stringify(o)}).catch(()=>{});
 const run=async()=>{
  try{
   const el=document.querySelector('[data-spu-id]');
   const spu=el?el.getAttribute('data-spu-id'):'';
   rep({kind:'env',spu:spu,title:document.title,shopline:!!window.Shopline});
   const bodies={list:{productId:spu,page:1,pageSize:12,locale:'en'},summary:{productId:spu},setting:{productId:spu},list2:{productId:spu,currentPage:1,pageSize:12}};
   const paths=['/comment/query/summary','/comment/query/list','/comment/query/setting'];
   for(const p of paths){
    for(const [bn,b] of Object.entries(bodies)){
     try{
      const r=await fetch('/api/gsv-comment-plugin'+p,{method:'POST',headers:{'content-type':'application/json'},credentials:'include',body:JSON.stringify(b)});
      const t=await r.text();
      rep({kind:'api',path:p,bodyName:bn,status:r.status,len:t.length,text:t.slice(0,20000)});
     }catch(e){rep({kind:'apierr',path:p,bodyName:bn,err:String(e&&e.message||e)});}
    }
   }
  }catch(e){rep({kind:'fatal',err:String(e&&e.message||e)});}
 };
 if(document.readyState==='complete')setTimeout(run,3000);else window.addEventListener('load',()=>setTimeout(run,3000));
})();`;
(async()=>{
 const v=await (await fetch("http://127.0.0.1:9222/json/version")).json();
 const ws=new WebSocket(v.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=()=>rej(new Error("ws"));setTimeout(()=>rej(new Error("open timeout")),10000);});
 let id=0;const pend=new Map();
 ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id);}};
 const send=(method,params,sessionId)=>new Promise((res,rej)=>{const i=++id;pend.set(i,res);const o={id:i,method,params:params||{}};if(sessionId)o.sessionId=sessionId;ws.send(JSON.stringify(o));setTimeout(()=>{if(pend.has(i)){pend.delete(i);rej(new Error("timeout "+method));}},25000);});
 const t=await send("Target.createTarget",{url:"about:blank"});
 const tid=t.result.targetId;
 const a=await send("Target.attachToTarget",{targetId:tid,flatten:true});
 const sid=a.result.sessionId;
 await send("Page.enable",{},sid);
 const s=await send("Page.addScriptToEvaluateOnNewDocument",{source:inject},sid);
 console.log("inject added",JSON.stringify(s.result||{}).slice(0,120));
 await send("Page.navigate",{url:SRC},sid);
 await sleep(20000);
 ws.close();process.exit(0);
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
