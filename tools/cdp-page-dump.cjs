// 只读：dump Glomyx 后台"应用"页，看 gm-ops 是否有"更新/重新授权"提示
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
  const url = process.argv[2] || 'https://admin.shopify.com/store/tz10ag-fj/settings/apps';
  const r = await fetch(`${HOST}/json/new?` + encodeURI(url), { method: 'PUT' });
  const t = await r.json();
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  await send('Page.enable', {});
  await sleep(12000);
  console.log('URL', await ev(send, 'location.href'));
  console.log('TITLE', await ev(send, 'document.title'));
  console.log('--- TEXT ---');
  console.log((await ev(send, `(document.body.innerText||'').slice(0,2200)`)));
  console.log('--- BUTTONS ---');
  console.log(await ev(send, `JSON.stringify([].slice.call(document.querySelectorAll('button,a[href]')).map(function(e){return ((e.innerText||'').trim().slice(0,36)+' | '+(e.getAttribute('href')||'')).slice(0,110)}).filter(function(s){return s.length>6}).slice(0,50),null,1)`));
  ws.close();
})();
