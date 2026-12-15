#!/usr/bin/env node
// 对既有 target 截图（不做任何导航）
const fs = require('fs');
const HOST = 'http://127.0.0.1:9222';
async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws error')); });
  let id = 0; const pending = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise((res) => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params })); });
  return { ws, send };
}
(async () => {
  const list = await (await fetch(`${HOST}/json/list`)).json();
  const t = list.find(a => a.id === process.argv[2]);
  if (!t) { console.log('TARGET_GONE'); return; }
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  const s = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(process.argv[3], Buffer.from(s.result.data, 'base64'));
  console.log('SAVED', process.argv[3]);
  ws.close();
})();
