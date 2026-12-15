// 只读：在"应用"页找 gm-ops 的详情链接 + 是否有"更新/需要处理"提示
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
  const r = await fetch(`${HOST}/json/new?` + encodeURI('https://admin.shopify.com/store/tz10ag-fj/settings/apps'), { method: 'PUT' });
  const t = await r.json();
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  await sleep(12000);
  console.log('APP LINKS:');
  console.log(await ev(send, `JSON.stringify([].slice.call(document.querySelectorAll('a[href*="/settings/apps/"]')).map(function(e){return (e.innerText||'').trim().slice(0,40)+' -> '+e.getAttribute('href')}).slice(0,15),null,1)`));
  console.log('TABS:');
  console.log(await ev(send, `JSON.stringify([].slice.call(document.querySelectorAll('[role=tab],a[href*="tab="]')).map(function(e){return (e.innerText||'').trim().slice(0,24)+' -> '+(e.getAttribute('href')||'')}).slice(0,12),null,1)`));
  console.log('WARN:');
  console.log(await ev(send, `JSON.stringify([].slice.call(document.querySelectorAll('*')).filter(function(e){var s=(e.innerText||'');return /需要更新|更新可|重新授权|需要操作|操作项|请求新/.test(s)&&s.length<220;}).map(function(e){return e.innerText.trim().slice(0,200)}).slice(0,6),null,1)`));
  ws.close();
})();
