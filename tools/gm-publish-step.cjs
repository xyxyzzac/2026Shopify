#!/usr/bin/env node
// 打开 Glomyx 相机品管理页 → 打开「管理发布」→ 切「在线商店」开关 → 截图（不自动点完成）
const fs = require('fs');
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
async function clickAt(send, x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await sleep(60);
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}
const ev = async (send, js) => {
  const r = await send('Runtime.evaluate', { expression: js, returnByValue: true, awaitPromise: true });
  return r.result && r.result.result ? r.result.result.value : JSON.stringify(r.result).slice(0, 400);
};
(async () => {
  const r = await fetch(`${HOST}/json/new?` + encodeURI('https://admin.shopify.com/store/tz10ag-fj/products/15581384867928'), { method: 'PUT' });
  const t = await r.json();
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  await sleep(11000);
  console.log('VIEWPORT', await ev(send, "JSON.stringify({w:innerWidth,h:innerHeight,dpr:devicePixelRatio})"));

  await clickAt(send, 1348, 168);   // 发布 管理入口
  await sleep(3000);
  console.log('DIALOG', await ev(send, "JSON.stringify({dialogs:document.querySelectorAll('[role=dialog]').length})"));

  // 找「在线商店」行的开关坐标
  const info = await ev(send, `(function(){
    var d=document.querySelector('[role=dialog]');if(!d)return JSON.stringify({err:'no_dialog'});
    var rows=[].slice.call(d.querySelectorAll('*')).filter(function(e){return (e.innerText||'').trim()==='在线商店';});
    if(!rows.length) return JSON.stringify({err:'no_row'});
    var el=rows[rows.length-1];
    var r=el.getBoundingClientRect();
    return JSON.stringify({labelX:Math.round(r.x),labelY:Math.round(r.y+r.height/2),text:d.innerText.replace(/\\s+/g,' ').slice(0,200)});
  })()`);
  console.log('ROW', info);
  const row = JSON.parse(info);
  if (row.err) { ws.close(); return; }

  // 开关通常在行右侧：对话框宽度内靠右
  const sw = await ev(send, `(function(){
    var d=document.querySelector('[role=dialog]');
    var el=[].slice.call(d.querySelectorAll('*')).filter(function(e){return (e.innerText||'').trim()==='在线商店';}).pop();
    var row=el; for(var i=0;i<8&&row;i++){ if(row.querySelector && row.querySelector('[role=switch],input[type=checkbox],s-internal-switch')) break; row=row.parentElement; }
    var s=row.querySelector('[role=switch],input[type=checkbox],s-internal-switch');
    if(!s) return JSON.stringify({err:'no_switch'});
    var r=s.getBoundingClientRect();
    s.click();
    return JSON.stringify({tag:s.tagName,role:s.getAttribute('role'),x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),checked:s.checked===undefined?null:s.checked});
  })()`);
  console.log('SWITCH', sw);

  await sleep(2500);
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('.tools/shot-pub2.png', Buffer.from(shot.result.data, 'base64'));
  console.log('SHOT .tools/shot-pub2.png TARGET', t.id);
  ws.close();
})();
