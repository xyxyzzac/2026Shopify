#!/usr/bin/env node
// 在既有 target 上执行任意 JS 表达式并打印结果
// 用法: node tools/cdp-eval.cjs <targetId> <jsFile>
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
  const js = fs.readFileSync(process.argv[3], 'utf8');
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  const r = await send('Runtime.evaluate', { expression: js, returnByValue: true, awaitPromise: true });
  const v = r.result && r.result.result ? r.result.result.value : JSON.stringify(r.result).slice(0, 800);
  console.log(v);
  ws.close();
})();
