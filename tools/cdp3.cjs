const HOST = 'http://127.0.0.1:9222';
const fs = require('fs');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function main() {
  const list = (await (await fetch(HOST + '/json/list')).json()).filter(t => t.type === 'page');
  const page = list[0];
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws')); });
  let id = 0; const pending = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise((res) => {
    const mid = ++id;
    const t = setTimeout(() => { pending.delete(mid); res({ timeout: true }); }, 5000);
    pending.set(mid, (m) => { clearTimeout(t); res(m); });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  const click = async (x, y) => {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    await sleep(300);
  };
  const steps = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  for (const s of steps) {
    if (s.click) { await click(s.click[0], s.click[1]); console.log('click', s.click.join(',')); }
    if (s.insert) { const r = await send('Input.insertText', { text: s.insert }); console.log('insert', s.insert, JSON.stringify(r).slice(0, 60)); }
    if (s.wait) await sleep(s.wait);
    if (s.shot) { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(s.shot, Buffer.from((r.result && r.result.data) || '', 'base64')); console.log('shot'); }
  }
  ws.close();
  process.exit(0);
}
main().catch(e => { console.log('ERR', e.message); process.exit(1); });
