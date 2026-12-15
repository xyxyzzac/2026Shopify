#!/usr/bin/env node
// 用 CDP 新开一个标签读页面（Cloudflare 挡住 fetch 时用），读完关标签。
// 用法: node tools/cdp-read.cjs <url> <waitMs> <jsExpr>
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
  const url = process.argv[2];
  const wait = Number(process.argv[3] || 8000);
  const expr = process.argv[4] || 'JSON.stringify({url:location.href,title:document.title,lang:document.documentElement.lang})';
  const r = await fetch(`${HOST}/json/new?` + encodeURI(url), { method: 'PUT' });
  const t = await r.json();
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  await sleep(wait);
  const res = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  const val = res.result && res.result.result ? res.result.result.value : JSON.stringify(res.result).slice(0, 800);
  console.log(typeof val === 'string' ? val.slice(0, 6000) : JSON.stringify(val));
  await fetch(`${HOST}/json/close/${t.id}`);
  ws.close();
})();
