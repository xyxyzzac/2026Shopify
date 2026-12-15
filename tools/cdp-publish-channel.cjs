#!/usr/bin/env node
// 在「管理发布」对话框里打开指定渠道的开关，然后点完成
// 用法: node tools/cdp-publish-channel.cjs <targetId> <channelText>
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
const ev = async (send, js) => {
  const r = await send('Runtime.evaluate', { expression: js, returnByValue: true, awaitPromise: true });
  return r.result && r.result.result ? r.result.result.value : JSON.stringify(r.result).slice(0, 500);
};
(async () => {
  const targetId = process.argv[2], channel = process.argv[3] || '在线商店';
  const list = await (await fetch(`${HOST}/json/list`)).json();
  const t = list.find(a => a.id === targetId);
  const { ws, send } = await connect(t.webSocketDebuggerUrl);

  const js = `(function(){
    var want=${JSON.stringify(channel)};
    var el=[].slice.call(document.querySelectorAll('*')).filter(function(e){return (e.innerText||'').trim()===want && e.children.length===0;})[0];
    if(!el) return JSON.stringify({err:'no_label'});
    var row=el;for(var i=0;i<6&&row.parentElement;i++){row=row.parentElement;if(row.querySelector('input[type=checkbox]'))break;}
    var cb=row.querySelector('input[type=checkbox]');
    var before=cb?cb.checked:null;
    if(cb){ cb.click(); }
    var after=cb?cb.checked:null;
    var btn=[].slice.call(document.querySelectorAll('button')).filter(function(b){return (b.innerText||'').trim()==='完成';})[0];
    if(btn) btn.click();
    return JSON.stringify({before:before,after:after,clickedDone:!!btn});
  })()`;
  console.log('STEP', await ev(send, js));
  await sleep(4000);
  console.log('AFTER', await ev(send, "JSON.stringify({dialogs:document.querySelectorAll('[role=dialog]').length,body:(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,200)})"));
  ws.close();
})();
