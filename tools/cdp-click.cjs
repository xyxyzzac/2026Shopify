#!/usr/bin/env node
// 在指定 CDP target 里点坐标并回读页面状态
// 用法: node tools/cdp-click.cjs <targetId> <x> <y> [waitMs] [jsExpr]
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

(async () => {
  const targetId = process.argv[2];
  const x = Number(process.argv[3]), y = Number(process.argv[4]);
  const wait = Number(process.argv[5] || 3000);
  const expr = process.argv[6] || "JSON.stringify({url:location.href,body:(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,600)})";
  const list = await (await fetch(`${HOST}/json/list`)).json();
  const t = list.find(x2 => x2.id === targetId);
  if (!t) { console.log('TARGET_GONE'); return; }
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await sleep(60);
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  await sleep(wait);
  const res = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  const val = res.result && res.result.result ? res.result.result.value : JSON.stringify(res.result).slice(0, 600);
  console.log(typeof val === 'string' ? val : JSON.stringify(val));
  ws.close();
})();
