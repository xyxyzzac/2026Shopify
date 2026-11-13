const HOST = 'http://127.0.0.1:9222';
const fs = require('fs');

async function targets() { const r = await fetch(HOST + '/json/list'); return r.json(); }
async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws error')); });
  let id = 0; const pending = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise((res) => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params })); });
  return { ws, send };
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function main() {
  const cmd = process.argv[2];
  const list = (await targets()).filter(t => t.type === 'page');
  const page = list[0];
  if (!page) { console.log('NO_PAGE'); return; }
  const { ws, send } = await connect(page.webSocketDebuggerUrl);
  if (cmd === 'eval') {
    const r = await send('Runtime.evaluate', { expression: process.argv[3], returnByValue: true, awaitPromise: true });
    console.log(JSON.stringify(r.result).slice(0, 4000));
  } else if (cmd === 'nav') {
    await send('Page.navigate', { url: process.argv[3] });
    await sleep(Number(process.argv[4] || 6000));
    const r = await send('Runtime.evaluate', { expression: 'location.href', returnByValue: true });
    console.log(JSON.stringify(r.result));
  } else if (cmd === 'shot') {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    const data = r.result?.data || '';
    fs.writeFileSync(process.argv[3], Buffer.from(data, 'base64'));
    console.log('saved ' + process.argv[3] + ' bytes=' + data.length);
  } else if (cmd === 'url') {
    const r = await send('Runtime.evaluate', { expression: 'location.href', returnByValue: true });
    console.log(JSON.stringify(r.result));
  }
  ws.close();
}
main().catch(e => console.log('ERR', e.message));
