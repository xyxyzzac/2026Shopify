const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function conn(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let id = 0; const pending = new Map();
    ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } };
    const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
    ws.onopen = () => resolve({ ws, send });
    ws.onerror = () => reject(new Error('ws error'));
    setTimeout(() => reject(new Error('open timeout')), 5000);
  });
}
const withT = (p, label, ms = 10000) => Promise.race([p.then(r => { console.log(label, 'OK'); return r; }), sleep(ms).then(() => { console.log(label, 'TIMEOUT'); return null; })]);
(async () => {
  const v = await (await fetch('http://127.0.0.1:9222/json/version')).json();
  const { send } = await conn(v.webSocketDebuggerUrl);
  const ctx = await withT(send('Target.createBrowserContext', { disposeOnDetach: false }), 'ctx');
  const t = await withT(send('Target.createTarget', { url: 'about:blank', browserContextId: ctx.browserContextId }), 'target');
  const a = await withT(send('Target.attachToTarget', { targetId: t.targetId, flatten: true }), 'attach');
  const sid = a && a.sessionId;
  console.log('sid', sid ? sid.slice(0, 8) : null);
  await withT(send('Emulation.setDeviceMetricsOverride', { width: 1460, height: 1600, deviceScaleFactor: 2, mobile: false }, sid), 'metrics');
  await withT(send('Page.navigate', { url: 'https://tz10ag-fj.myshopify.com/products/glomyx-motor-scent?preview_theme_id=189060284504' }, sid), 'navigate');
  await sleep(15000);
  const ev = await withT(send('Runtime.evaluate', { expression: 'document.readyState + "|" + document.title + "|" + (document.querySelector(".shipping-container") ? 1 : 0)', returnByValue: true }, sid), 'eval');
  console.log('EVAL', JSON.stringify(ev && ev.result));
  await send('Target.closeTarget', { targetId: t.targetId }).catch(() => {});
  process.exit(0);
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
