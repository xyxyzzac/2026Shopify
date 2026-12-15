#!/usr/bin/env node
// 鐢?fetch 鐩存帴 POST銆屽垱寤虹増鏈€嶈〃鍗曪紙鍙帶銆佽兘鐪嬪搷搴旂爜锛夛紝澶辫触浼氭墦鍗版湇鍔＄閿欒鐗囨
// 鐢ㄦ硶: node tools/gm-post-version.cjs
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
  await sleep(9000);

  const JS = `(async function(){
    var h=document.querySelector('input[name="version[app_module_data][app_access][access]"]');
    if(!h) return JSON.stringify({err:'NO_HIDDEN'});
    var f=h.form;
    var fd=new FormData(f);
    fd.set('version[app_module_data][app_access][access]', ${JSON.stringify(SCOPES)});
    if(!fd.get('version[version_tag]')||fd.get('version[version_tag]')===''){ fd.set('version[version_tag]','gm-ops-2'); }
    var res=await fetch(f.action,{method:'POST',body:fd,credentials:'include',redirect:'follow',headers:{'Accept':'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8','Turbo-Frame':'','X-Requested-With':'XMLHttpRequest'}});
    var txt=await res.text();
    var errs=(txt.match(/[^<>]{0,80}(涓嶈兘涓虹┖|閿欒|invalid|error)[^<>]{0,80}/gi)||[]).slice(0,4);
    return JSON.stringify({status:res.status,url:res.url,len:txt.length,errs:errs,title:(txt.match(/<title>([\\s\\S]*?)<\\/title>/)||[])[1]});
  })()`;
  const res = await send('Runtime.evaluate', { expression: JS, returnByValue: true, awaitPromise: true });
  console.log(res.result && res.result.result ? res.result.result.value : JSON.stringify(res.result).slice(0, 800));
  ws.close();
})();

