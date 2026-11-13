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
  const list = (await targets()).filter(t => t.type === 'page');
  const page = list[0];
  const { ws, send } = await connect(page.webSocketDebuggerUrl);
  const evalJS = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); return r.result && r.result.result ? r.result.result.value : null; };
  const click = async (x, y) => {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await sleep(50);
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    await sleep(250);
  };
  const type = async (text) => {
    for (const ch of text) {
      await send('Input.dispatchKeyEvent', { type: 'keyDown', text: ch, unmodifiedText: ch, key: ch });
      await send('Input.dispatchKeyEvent', { type: 'char', text: ch, unmodifiedText: ch, key: ch });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', text: ch, unmodifiedText: ch, key: ch });
      await sleep(40);
    }
  };
  const steps = JSON.parse(process.argv[2]);
  for (const s of steps) {
    if (s.click) { await click(s.click[0], s.click[1]); console.log('click', s.click.join(',')); }
    if (s.type) { await type(s.type); console.log('type', s.type); }
    if (s.wait) await sleep(s.wait);
    if (s.shot) { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(s.shot, Buffer.from((r.result && r.result.data) || '', 'base64')); console.log('shot', s.shot); }
    if (s.text) console.log('TEXT:', String(await evalJS('document.body.innerText.replace(/\\s+/g," ").slice(' + (s.text[0] || 0) + ',' + (s.text[1] || 800) + ')')).slice(0, 1500));
  }
  ws.close();
}
main().catch(e => console.log('ERR', e.message));
