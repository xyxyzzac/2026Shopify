// 只读：dump app 版本页上的按钮/链接，以及"当前发布版本"的提示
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
  const r = await fetch(`${HOST}/json/new?` + encodeURI('https://dev.shopify.com/dashboard/245653357/apps/452902780929/versions'), { method: 'PUT' });
  const t = await r.json();
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  await send('Page.enable', {});
  await sleep(11000);
  console.log('CONTROLS:');
  console.log(await ev(send, `JSON.stringify([].slice.call(document.querySelectorAll('button,a[href]')).map(function(e){return (e.tagName+':'+(e.innerText||'').trim().slice(0,40)+' | '+(e.getAttribute('href')||'')).slice(0,120)}).filter(function(s){return s.length>6}).slice(0,60),null,1)`));
  console.log('ROW LINKS:');
  console.log(await ev(send, `JSON.stringify([].slice.call(document.querySelectorAll('a[href*="/versions/"]')).map(function(e){return e.innerText.trim().slice(0,30)+' -> '+e.getAttribute('href')}).slice(0,10),null,1)`));
  ws.close();
})();
