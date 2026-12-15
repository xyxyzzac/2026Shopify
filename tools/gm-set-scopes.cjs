#!/usr/bin/env node
// 用隐藏字段直接写入 scopes 并提交「创建版本」表单
// 用法: node tools/gm-set-scopes.cjs [--apply]
const HOST = 'http://127.0.0.1:9222';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const SCOPES = [
  'write_customers', 'write_price_rules', 'write_discounts', 'write_files', 'write_legal_policies',
  'write_markets', 'write_online_store_navigation', 'write_orders', 'write_products', 'write_shipping',
  'write_content', 'write_themes', 'write_translations',
  'read_publications', 'write_publications', 'read_locations', 'read_inventory', 'write_inventory'
].join(',');

async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws error')); });
  let id = 0; const pending = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise((res) => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params })); });
  return { ws, send };
}

(async () => {
  const apply = process.argv.includes('--apply');
  const r = await fetch(`${HOST}/json/new?` + encodeURI('https://dev.shopify.com/dashboard/245653357/apps/452902780929/versions/new'), { method: 'PUT' });
  const t = await r.json();
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  await sleep(9000);

  const setJs = `(function(){
    var h=document.querySelector('input[name="version[app_module_data][app_access][access]"]');
    if(!h) return 'NO_HIDDEN';
    h.value=${JSON.stringify(SCOPES)};
    h.dispatchEvent(new Event('input',{bubbles:true}));
    h.dispatchEvent(new Event('change',{bubbles:true}));
    var tag=document.querySelector('input[name="version[version_tag]"]');
    if(tag && !tag.value){ tag.value='gm-ops-2'; tag.dispatchEvent(new Event('input',{bubbles:true})); }
    return 'SET len='+h.value.length+' tag='+(tag?tag.value:'');
  })()`;
  const a = await send('Runtime.evaluate', { expression: setJs, returnByValue: true });
  console.log('SET', a.result && a.result.result ? a.result.result.value : JSON.stringify(a.result).slice(0, 300));

  if (!apply) { console.log('DRY_RUN (加 --apply 才提交)'); ws.close(); return; }

  const subJs = `(function(){
    var h=document.querySelector('input[name="version[app_module_data][app_access][access]"]');
    var f=h?h.form:null;
    if(!f) return 'NO_FORM';
    f.requestSubmit ? f.requestSubmit() : f.submit();
    return 'SUBMITTED';
  })()`;
  const s = await send('Runtime.evaluate', { expression: subJs, returnByValue: true });
  console.log('SUBMIT', s.result && s.result.result ? s.result.result.value : JSON.stringify(s.result).slice(0, 300));

  await sleep(9000);
  const after = await send('Runtime.evaluate', { expression: "JSON.stringify({url:location.href,body:(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,400)})", returnByValue: true });
  console.log('AFTER', after.result && after.result.result ? after.result.result.value : JSON.stringify(after.result).slice(0, 400));
  ws.close();
})();
