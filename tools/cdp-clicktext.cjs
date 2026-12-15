#!/usr/bin/env node
// 在目标页里按文本找到元素并尝试点击（穿透 shadow DOM），点完回读状态
// 用法: node tools/cdp-clicktext.cjs <targetId> <text> [waitMs]
const HOST = 'http://127.0.0.1:9222';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws error')); });
  let id = 0; const pending = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise((res) => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params })); });
  return { ws, send };
}

const CLICK_JS = (text) => `(function(){
  var target=${JSON.stringify(text)};var hits=[];
  function walk(root){
    var els=root.querySelectorAll('*');
    for(var i=0;i<els.length;i++){
      var e=els[i];var t=(e.innerText||e.textContent||'').replace(/\\s+/g,' ').trim();
      if(t===target){hits.push(e);}
      if(e.shadowRoot)walk(e.shadowRoot);
    }
  }
  walk(document);
  if(!hits.length) return JSON.stringify({ok:false,reason:'notfound'});
  var e=hits[hits.length-1];
  try{ e.click(); }catch(err){}
  var r=e.getBoundingClientRect();
  return JSON.stringify({ok:true,hits:hits.length,rect:{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)},tag:e.tagName});
})()`;

(async () => {
  const targetId = process.argv[2];
  const text = process.argv[3];
  const wait = Number(process.argv[4] || 3500);
  const list = await (await fetch(`${HOST}/json/list`)).json();
  const t = list.find(a => a.id === targetId);
  if (!t) { console.log('TARGET_GONE'); return; }
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  const r1 = await send('Runtime.evaluate', { expression: CLICK_JS(text), returnByValue: true });
  console.log('click', r1.result && r1.result.result ? r1.result.result.value : JSON.stringify(r1.result).slice(0, 400));
  await sleep(wait);
  const r2 = await send('Runtime.evaluate', { expression: "JSON.stringify({url:location.href,dialogs:document.querySelectorAll('[role=dialog]').length,body:(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,500)})", returnByValue: true });
  console.log('after', r2.result && r2.result.result ? r2.result.result.value : JSON.stringify(r2.result).slice(0, 400));
  ws.close();
})();
