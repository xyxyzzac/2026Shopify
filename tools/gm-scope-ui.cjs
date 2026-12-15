#!/usr/bin/env node
// 通过 UI 把 scope 加进「权限范围」选择器（点开 → 搜索 → 回车 × N），然后回读隐藏字段
const HOST = 'http://127.0.0.1:9222';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const ADD = ['read_publications', 'write_publications', 'read_locations', 'read_inventory', 'write_inventory'];

async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws error')); });
  let id = 0; const pending = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise((res) => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params })); });
  return { ws, send };
}
async function clickAt(send, x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await sleep(50);
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}
async function pressEnter(send) {
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', windowsVirtualKeyCode: 13, code: 'Enter', key: 'Enter' });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', windowsVirtualKeyCode: 13, code: 'Enter', key: 'Enter' });
}
const ev = async (send, js) => {
  const r = await send('Runtime.evaluate', { expression: js, returnByValue: true, awaitPromise: true });
  return r.result && r.result.result ? r.result.result.value : JSON.stringify(r.result).slice(0, 400);
};

(async () => {
  const r = await fetch(`${HOST}/json/new?` + encodeURI('https://dev.shopify.com/dashboard/245653357/apps/452902780929/versions/new'), { method: 'PUT' });
  const t = await r.json();
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  await sleep(9000);

  const comboJs = `(function(){
    var el=[].slice.call(document.querySelectorAll('div,button,span')).filter(function(e){return (e.innerText||'').trim()==='从列表中选择';})[0];
    if(!el) return 'NO_COMBO';
    var r=el.getBoundingClientRect();
    return JSON.stringify({x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),w:Math.round(r.width),h:Math.round(r.height)});
  })()`;
  const c = JSON.parse(await ev(send, comboJs));
  if (!c.x) { console.log('COMBO', c); ws.close(); return; }
  await clickAt(send, c.x, c.y);
  await sleep(1200);

  const searchJs = `(function(){
    var s=document.getElementById('select_scopes-search');
    if(!s) return JSON.stringify({found:false});
    var r=s.getBoundingClientRect();
    return JSON.stringify({found:true,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),w:Math.round(r.width),h:Math.round(r.height),vis:getComputedStyle(s).display});
  })()`;
  const s = JSON.parse(await ev(send, searchJs));
  console.log('SEARCH', JSON.stringify(s));
  if (!s.found) { ws.close(); return; }
  await clickAt(send, s.x, s.y);

  for (const scope of ADD) {
    await send('Input.insertText', { text: scope });
    await sleep(700);
    await pressEnter(send);
    await sleep(700);
    const hv = await ev(send, `JSON.stringify({hidden:(document.querySelector('input[name="version[app_module_data][app_access][access]"]')||{}).value,search:(document.getElementById('select_scopes-search')||{}).value})`);
    console.log(scope, hv);
  }
  ws.close();
})();
