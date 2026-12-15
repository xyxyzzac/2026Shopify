#!/usr/bin/env node
// 在目标页列出匹配文本的所有元素及其标签/属性/尺寸，便于定位真按钮
const HOST = 'http://127.0.0.1:9222';
async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws error')); });
  let id = 0; const pending = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise((res) => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params })); });
  return { ws, send };
}
const JS = (text) => `(function(){
  var target=${JSON.stringify(text)};var out=[];
  function walk(root){
    var els=root.querySelectorAll('*');
    for(var i=0;i<els.length;i++){
      var e=els[i];var t=(e.innerText||e.textContent||'').replace(/\\s+/g,' ').trim();
      if(t===target){
        var r=e.getBoundingClientRect();
        out.push({tag:e.tagName,role:e.getAttribute('role'),aria:e.getAttribute('aria-haspopup'),cls:(e.className||'').toString().slice(0,40),x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),w:Math.round(r.width),h:Math.round(r.height),parent:e.parentElement?e.parentElement.tagName:''});
      }
      if(e.shadowRoot)walk(e.shadowRoot);
    }
  }
  walk(document);
  return JSON.stringify(out.slice(-14));
})()`;
(async () => {
  const list = await (await fetch(`${HOST}/json/list`)).json();
  const t = list.find(a => a.id === process.argv[2]);
  if (!t) { console.log('TARGET_GONE'); return; }
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  const r = await send('Runtime.evaluate', { expression: JS(process.argv[3]), returnByValue: true });
  console.log(r.result && r.result.result ? r.result.result.value : JSON.stringify(r.result).slice(0, 600));
  ws.close();
})();
