const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function conn(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let id = 0;
    const pending = new Map();
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) {
        const p = pending.get(m.id);
        pending.delete(m.id);
        m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result);
      }
    };
    const send = (method, params = {}, sessionId) =>
      new Promise((res, rej) => {
        const i = ++id;
        pending.set(i, { res, rej });
        ws.send(JSON.stringify({ id: i, method, params, sessionId }));
      });
    ws.onopen = () => resolve({ ws, send });
    ws.onerror = () => reject(new Error('ws error'));
    setTimeout(() => reject(new Error('open timeout')), 5000);
  });
}

(async () => {
  const v = await (await fetch('http://127.0.0.1:9222/json/version')).json();
  console.log('version ok', v.Browser);
  const { send } = await conn(v.webSocketDebuggerUrl);
  const withT = (p, label, ms = 8000) =>
    Promise.race([
      p.then((r) => {
        console.log(label, 'OK');
        return r;
      }),
      sleep(ms).then(() => {
        console.log(label, 'TIMEOUT');
        return null;
      })
    ]);
  await withT(send('Target.getTargets'), 'getTargets');
  const ctx = await withT(send('Target.createBrowserContext', { disposeOnDetach: false }), 'createBrowserContext');
  console.log('ctx', ctx && ctx.browserContextId);
  if (ctx) {
    const t = await withT(send('Target.createTarget', { url: 'about:blank', browserContextId: ctx.browserContextId }), 'createTarget');
    console.log('target', t && t.targetId);
    if (t) await send('Target.closeTarget', { targetId: t.targetId }).catch(() => {});
    await send('Target.disposeBrowserContext', { browserContextId: ctx.browserContextId }).catch(() => {});
  }
  process.exit(0);
})().catch((e) => {
  console.log('ERR', e.message);
  process.exit(1);
});
