#!/usr/bin/env node
// 打开相机品管理页 → 管理发布 → 用 shadowRoot 里的真实开关勾上「在线商店」→ JS 点完成 → 回读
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
  return r.result && r.result.result ? r.result.result.value : JSON.stringify(r.result).slice(0, 500);
};
(async () => {
  const r = await fetch(`${HOST}/json/new?` + encodeURI('https://admin.shopify.com/store/tz10ag-fj/products/15581384867928'), { method: 'PUT' });
  const t = await r.json();
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  await sleep(12000);
  await clickAt(send, 1348, 168);
  await sleep(3500);
  console.log('DIALOG', await ev(send, "JSON.stringify({d:document.querySelectorAll('[role=dialog]').length})"));

  // 1) 找到「在线商店」行的开关并打印它的 shadow 结构
  const dump = await ev(send, `(function(){
    var d=document.querySelector('[role=dialog]');if(!d)return 'NO_DIALOG';
    var labels=[].slice.call(d.querySelectorAll('*')).filter(function(e){return (e.innerText||'').trim()==='在线商店';});
    if(!labels.length) return 'NO_LABEL';
    var row=labels[labels.length-1];
    for(var i=0;i<8&&row;i++){ if(row.querySelector && row.querySelector('s-internal-switch')) break; row=row.parentElement; }
    if(!row) return 'NO_ROW';
    var sw=row.querySelector('s-internal-switch');
    if(!sw) return 'NO_SWITCH_EL';
    var sr=sw.shadowRoot?sw.shadowRoot.innerHTML.slice(0,300):'NO_SHADOW';
    return JSON.stringify({shadow:sr,tag:sw.tagName});
  })()`);
  console.log('SW_DUMP', dump);

  // 2) 点真实开关
  const toggled = await ev(send, `(function(){
    var d=document.querySelector('[role=dialog]');if(!d)return 'NO_DIALOG';
    var labels=[].slice.call(d.querySelectorAll('*')).filter(function(e){return (e.innerText||'').trim()==='在线商店';});
    var row=labels[labels.length-1];
    for(var i=0;i<8&&row;i++){ if(row.querySelector && row.querySelector('s-internal-switch')) break; row=row.parentElement; }
    var sw=row.querySelector('s-internal-switch');
    var inner=sw.shadowRoot?sw.shadowRoot.querySelector('button,input,[role=switch]'):null;
    var before=inner?(inner.checked!==undefined?inner.checked:inner.getAttribute('aria-checked')):null;
    if(inner){ inner.click(); }
    var after=inner?(inner.checked!==undefined?inner.checked:inner.getAttribute('aria-checked')):null;
    return JSON.stringify({before:before,after:after,innerTag:inner?inner.tagName:null});
  })()`);
  console.log('TOGGLE', toggled);
  await sleep(1500);

  // 3) 用 JS 点「完成」
  const done = await ev(send, `(function(){
    var d=document.querySelector('[role=dialog]');if(!d)return 'NO_DIALOG';
    var btns=[].slice.call(d.querySelectorAll('button')).filter(function(b){return (b.innerText||'').trim()==='完成';});
    if(!btns.length) return 'NO_DONE_BTN';
    var b=btns[btns.length-1];
    b.click();
    return 'CLICKED disabled='+b.disabled;
  })()`);
  console.log('DONE', done);
  await sleep(6000);
  console.log('AFTER', await ev(send, "JSON.stringify({d:document.querySelectorAll('[role=dialog]').length,st:(document.body.innerText||'').match(/此产品未在任何位置发布|在线商店 于|已发布到/g)||[]})"));
  console.log('TARGET', t.id);
  ws.close();
})();
