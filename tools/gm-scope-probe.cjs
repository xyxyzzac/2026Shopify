#!/usr/bin/env node
// 试验：点击某个 scope 复选框后，隐藏字段是否被填充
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
    var box=[].slice.call(document.querySelectorAll('input[type=checkbox]')).filter(function(e){return e.value==='read_publications';})[0];
    if(!box) return 'NO_BOX';
    box.click();
    var h=document.querySelector('input[name="version[app_module_data][app_access][access]"]');
    var combo=[].slice.call(document.querySelectorAll('*')).filter(function(e){return (e.innerText||'').trim()==='从列表中选择';})[0];
    return JSON.stringify({hidden:h?h.value.slice(0,200):null,checked:box.checked,comboTag:combo?combo.tagName:null});
  })()`;
  const res = await send('Runtime.evaluate', { expression: JS, returnByValue: true });
  console.log(res.result && res.result.result ? res.result.result.value : JSON.stringify(res.result).slice(0, 600));
  await sleep(1500);
  const res2 = await send('Runtime.evaluate', { expression: `JSON.stringify({hidden:(document.querySelector('input[name="version[app_module_data][app_access][access]"]')||{}).value})`, returnByValue: true });
  console.log('AFTER1.5s', res2.result && res2.result.result ? res2.result.result.value : '');
  ws.close();
})();
