#!/usr/bin/env node
// 列出文本为「发布」的元素及其祖先按钮信息
// 用法: node tools/gm-probe-publish.cjs <targetId>
const HOST = 'http://127.0.0.1:9222';
async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws error')); });
  let id = 0; const pending = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise((res) => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params })); });
  return { ws, send };
}
(async () => {
  const list = await (await fetch(`${HOST}/json/list`)).json();
  const t = list.find(a => a.id === process.argv[2]);
  if (!t) { console.log('TARGET_GONE'); return; }
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  const js = `(function(){
    var out=[];
    function walk(root){
      root.querySelectorAll('*').forEach(function(e){
        var tx=(e.innerText||'').replace(/\\s+/g,' ').trim();
        if(tx==='发布'||tx==='管理发布'){
          var r=e.getBoundingClientRect();
          var anc=[];var p=e;
          for(var i=0;i<4&&p;i++){ anc.push(p.tagName+(p.getAttribute('role')?':'+p.getAttribute('role'):'')+(p.tagName==='BUTTON'?'[btn]':'')); p=p.parentElement; }
          out.push({t:tx,tag:e.tagName,role:e.getAttribute('role'),x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),w:Math.round(r.width),h:Math.round(r.height),anc:anc.join(' < ')});
        }
        if(e.shadowRoot) walk(e.shadowRoot);
      });
    }
    walk(document);
    return JSON.stringify(out);
  })()`;
  const r = await send('Runtime.evaluate', { expression: js, returnByValue: true });
  console.log(r.result && r.result.result ? r.result.result.value : JSON.stringify(r.result).slice(0, 500));
  ws.close();
})();
