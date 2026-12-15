// P0 回读（只读）：确认副本 4 处已改、结构合法、live 未动
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8'));
const H = { 'X-Shopify-Access-Token': tok.access_token };
const V = '2024-10', DOMAIN = 'xhj8pg-ir.myshopify.com', COPY = '190232166633', MAIN = '190093623529';
async function asset(theme, key) {
  const u = `https://${DOMAIN}/admin/api/${V}/themes/${theme}/assets.json?asset[key]=${encodeURIComponent(key)}&fields=key,value,size,updated_at`;
  const r = await fetch(u, { headers: H }); const txt = await r.text();
  if (!r.ok) throw new Error(`GET ${key} HTTP ${r.status}`);
  const a = JSON.parse(txt).asset; a.charLen = a.value.length; a.lines = a.value.split('\n').length - 1; return a;
}
(async () => {
  const cp = await asset(COPY, 'templates/product.json');
  const mn = await asset(MAIN, 'templates/product.json');
  const j = JSON.parse(cp.value);
  const sec = j.sections;
  const mainSec = sec['main-product'];
  const tabs = sec['tabs'];
  const grp = mainSec.blocks.group_product_rjwCiM.blocks;
  const pdr = grp.product_extra_link_n7Vykn.blocks.product_delivery_return_YGMXYQ.settings;
  const dr = grp.delivery_return_jwgTaG.settings;
  const checks = [];
  const add = (label, pass, detail) => { checks.push({ label, pass, detail }); };

  add('① Return Policies tab 指向 /pages/return-policy',
    tabs.blocks.tab_html_fjtD4a.settings.page === 'return-policy',
    `tab_html_fjtD4a.page = ${tabs.blocks.tab_html_fjtD4a.settings.page}`);
  add('② 空 tab（wash-care）已删，tab 顺序 3 项',
    !tabs.blocks.tab_html_GUBKNW && tabs.block_order.length === 3,
    `block_order = ${JSON.stringify(tabs.block_order)}；tab_html_GUBKNW 存在=${!!tabs.blocks.tab_html_GUBKNW}`);
  add('③ product_delivery_return 的 page_delivery 指向 /pages/shipping-policy',
    pdr.page_delivery === 'shipping-policy',
    `page_delivery = ${pdr.page_delivery}`);
  add('④ 时效 10–17 个工作日 + 退货窗口按政策页措辞（收到后 30 天）',
    /10–17 business days/.test(dr.content_devivery) && /30 days<\/strong> of receiving your order/.test(dr.content_return),
    `delivery="${dr.content_devivery}" return="${dr.content_return}"`);
  add('残留检查：wash-care / shipping-delivery / 12-26 / $59 阈值 5900 全部为 0',
    cp.value.indexOf('wash-care') === -1 && cp.value.indexOf('shipping-delivery') === -1 && cp.value.indexOf('12-26') === -1 && cp.value.indexOf('5900') === -1,
    `wash-care=${cp.value.indexOf('wash-care')} shipping-delivery=${cp.value.indexOf('shipping-delivery')} 12-26=${cp.value.indexOf('12-26')} 5900=${cp.value.indexOf('5900')}`);
  add('live main 未被本次改动触碰（仍是 391 行 + 12-26 原文）',
    mn.lines === 391 && mn.value.indexOf('12-26') !== -1,
    `main lines=${mn.lines} size=${mn.size} 12-26@${mn.value.indexOf('12-26')}`);

  let pass = 0;
  for (const c of checks) { console.log(`${c.pass ? '✅' : '❌'} ${c.label}\n     ${c.detail}`); if (c.pass) pass++; }
  const result = {
    verifiedAt: new Date().toISOString(), copy: COPY, main: MAIN,
    copyAsset: { size: cp.size, chars: cp.charLen, lines: cp.lines, updated_at: cp.updated_at },
    mainAsset: { size: mn.size, chars: mn.charLen, lines: mn.lines, updated_at: mn.updated_at },
    checks, allPass: pass === checks.length
  };
  fs.writeFileSync(path.join(__dirname, 'p0-apply-result.json'), JSON.stringify(result, null, 2), 'utf8');
  console.log(`\n通过 ${pass}/${checks.length}；结果已写 p0-apply-result.json`);
  process.exit(pass === checks.length ? 0 : 7);
})().catch(e => { console.error(e); process.exit(1); });
