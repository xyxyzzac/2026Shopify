#!/usr/bin/env node
// 直接 POST 创建版本表单（不跟随重定向），打印状态码与 Location，判断是否创建成功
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
  const r = await fetch(`${HOST}/json/new?` + encodeURI('https://dev.shopify.com/dashboard/245653357/apps/452902780929/versions/new'), { method: 'PUT' });
  const t = await r.json();
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  await sleep(10000);
  const JS = `(async function(){
    var h=document.querySelector('input[name="version[app_module_data][app_access][access]"]');
    if(!h) return JSON.stringify({err:'NO_HIDDEN'});
    var fd=new FormData(h.form);
    fd.set('version[app_module_data][app_access][access]', ${JSON.stringify(SCOPES)});
    fd.set('version[version_tag]','gm-ops-2');
    var res=await fetch(h.form.action,{method:'POST',body:fd,credentials:'include',redirect:'manual',headers:{'Accept':'text/html,application/xhtml+xml'}});
    var loc=res.headers.get('location');
    var txt='';
    try{ txt=(await res.text()).slice(0,200);}catch(e){}
    return JSON.stringify({status:res.status,location:loc,len:txt.length,head:txt.slice(0,120)});
  })()`;
  const res = await send('Runtime.evaluate', { expression: JS, returnByValue: true, awaitPromise: true });
  console.log(res.result && res.result.result ? res.result.result.value : JSON.stringify(res.result).slice(0, 600));
  ws.close();
})();
