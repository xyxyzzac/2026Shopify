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
  const evalJS = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    return r.result && r.result.result ? r.result.result.value : JSON.stringify(r.result).slice(0, 500);
  };
  if (cmd === 'eval') console.log(JSON.stringify(await evalJS(process.argv[3])).slice(0, 4000));
  else if (cmd === 'nav') { await send('Page.navigate', { url: process.argv[3] }); await sleep(Number(process.argv[4] || 6000)); console.log(await evalJS('location.href')); }
  else if (cmd === 'shot') { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(process.argv[3], Buffer.from((r.result && r.result.data) || '', 'base64')); console.log('saved'); }
  else if (cmd === 'rect') {
    const text = process.argv[3];
    const js = '(function(){var t=' + JSON.stringify(text) + ';var all=document.querySelectorAll("*");for(var i=0;i<all.length;i++){var e=all[i];if(e.children.length===0&&(e.textContent||"").indexOf(t)>=0){var r=e.getBoundingClientRect();return JSON.stringify({x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),w:Math.round(r.width),h:Math.round(r.height)});}}var b=document.body.innerText.indexOf(t);return b>=0?"found-in-text":"notfound";})()';
    console.log(await evalJS(js));
  }
  else if (cmd === 'clickxy') {
    const x = Number(process.argv[3]), y = Number(process.argv[4]);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await sleep(60);
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    console.log('clicked ' + x + ',' + y);
    await sleep(Number(process.argv[5] || 3000));
  }
  else if (cmd === 'url') console.log(await evalJS('location.href'));
  else if (cmd === 'text') console.log(String(await evalJS('document.body.innerText.slice(0,' + (process.argv[3] || 3000) + ')')).slice(0, 4000));
  ws.close();
}
main().catch(e => console.log('ERR', e.message));
