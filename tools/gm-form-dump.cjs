#!/usr/bin/env node
// 读 dev dashboard 创建版本页的表单状态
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
(async () => {
  const r = await fetch(`${HOST}/json/new?` + encodeURI('https://dev.shopify.com/dashboard/245653357/apps/452902780929/versions/new'), { method: 'PUT' });
  const t = await r.json();
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  await sleep(9000);
  const JS = `(function(){
    var h=document.querySelector('input[name="version[app_module_data][app_access][access]"]');
    var names={};document.querySelectorAll('input[type=checkbox]').forEach(function(e){var n=e.name||'(noname)';names[n]=(names[n]||0)+1;});
    var errs=[].slice.call(document.querySelectorAll('.error,[role=alert],.flash')).map(function(e){return (e.innerText||'').slice(0,120);});
    var inputs=[].slice.call(document.querySelectorAll('input[name^="version["]')).map(function(e){return e.name+'='+(e.value||'').slice(0,60)+'|'+e.type;});
    return JSON.stringify({hiddenAccess:h?h.value:null,checkboxNames:names,alerts:errs,versionInputs:inputs.slice(0,15)});
  })()`;
  const res = await send('Runtime.evaluate', { expression: JS, returnByValue: true });
  console.log(res.result && res.result.result ? res.result.result.value : JSON.stringify(res.result).slice(0, 800));
  ws.close();
})();
