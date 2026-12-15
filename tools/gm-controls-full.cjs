// 只读：在 gm-ops-2 版本页列出所有可点控件的完整文字/aria-label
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
  const url = process.argv[2];
  const r = await fetch(`${HOST}/json/new?` + encodeURI(url), { method: 'PUT' });
  const t = await r.json();
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  await sleep(12000);
  console.log(await ev(send, `JSON.stringify([].slice.call(document.querySelectorAll('button,a[role=menuitem],summary,[role=button]')).map(function(e){
    var txt=(e.innerText||'').trim().replace(/\\s+/g,' ');
    var aria=e.getAttribute('aria-label')||'';
    var tid=e.getAttribute('data-testid')||'';
    if(!txt && !aria) return null;
    return (e.tagName+' "'+txt.slice(0,40)+'" aria="'+aria.slice(0,40)+'" tid="'+tid.slice(0,30)+'"').slice(0,140);
  }).filter(Boolean).slice(0,60),null,1)`));
  ws.close();
})();
