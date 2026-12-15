// P0 商品页「退货政策」tab 指向错误页面 —— 只写副本 190232166633
// 用法：node p0-apply.cjs            （dry-run，只打印）
//       node p0-apply.cjs --apply    （写副本，不碰 live）
// 断言：行号+逐字内容对不上、或改后 JSON 不合法、或残留旧值 → exit 非 0，且不写店
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8'));
const DOMAIN = 'xhj8pg-ir.myshopify.com';
const V = '2024-10';
const COPY = '190232166633';
const MAIN = '190093623529';
const H = { 'X-Shopify-Access-Token': tok.access_token, 'Content-Type': 'application/json' };
const APPLY = process.argv.includes('--apply');

async function fetchAsset(theme, key) {
  const u = `https://${DOMAIN}/admin/api/${V}/themes/${theme}/assets.json?asset[key]=${encodeURIComponent(key)}&fields=key,value,size,updated_at`;
  const r = await fetch(u, { headers: H });
  const txt = await r.text();
  if (!r.ok) throw new Error(`GET ${key} HTTP ${r.status}`);
  return JSON.parse(txt).asset;
}
async function putAsset(theme, key, value) {
  const r = await fetch(`https://${DOMAIN}/admin/api/${V}/themes/${theme}/assets.json`, {
    method: 'PUT', headers: H, body: JSON.stringify({ asset: { key, value } })
  });
  const txt = await r.text();
  if (!r.ok) throw new Error(`PUT ${key} HTTP ${r.status} ${txt.slice(0, 300)}`);
  return JSON.parse(txt).asset;
}

function must(lines, idx, expectSub, label) {
  const line = lines[idx];
  if (line === undefined || line.indexOf(expectSub) === -1) {
    console.error(`断言失败 @${label} 行 ${idx + 1}: 期望含 ${JSON.stringify(expectSub)}，实际 ${JSON.stringify(line)}`);
    process.exit(2);
  }
}

(async () => {
  const live = await fetchAsset(MAIN, 'templates/product.json');
  const asset = await fetchAsset(COPY, 'templates/product.json');
  const before = asset.value;
  const lines = before.split('\n');
  console.log(`取到副本 product.json：${asset.size} bytes / ${lines.length} 行（${asset.updated_at}）`);
  console.log(`live main：${live.size} bytes，与副本相同=${live.value === before}`);

  // ——— 改前断言（逐行逐字；idx = 行号-1）———
  must(lines, 153, '"page_delivery": "shipping-delivery"', '③ page_delivery');
  must(lines, 174, '"content_devivery": "<p>Delivery: <strong>10–17 business days', '④ 时效(D8 已改)');
  must(lines, 176, 'Return within <strong>30 days<\\/strong> of purchase', '④ 退货窗口');
  must(lines, 273, '"page": "privacy-policy"', '① Return Policies tab');
  must(lines, 275, '},', '② fjtD4a 收尾逗号');
  must(lines, 276, '"tab_html_GUBKNW": {', '② 待删空 tab 起始');
  must(lines, 281, '"page": "wash-care"', '② 待删空 tab 的 page');
  must(lines, 283, '}', '② 待删空 tab 的 block 收尾');
  must(lines, 288, '"tab_html_fjtD4a",', '② block_order 前项');
  must(lines, 289, '"tab_html_GUBKNW"', '② block_order 待删项');

  // 唯一性
  const countOf = (sub) => lines.filter(l => l.indexOf(sub) !== -1).length;
  const c1 = countOf('"page": "privacy-policy"'), c3 = countOf('"shipping-delivery"'), c2 = countOf('"wash-care"');
  console.log(`唯一性：privacy-policy=${c1}（应 1）、shipping-delivery=${c3}（应 1）、wash-care=${c2}（应 1）`);
  if (c1 !== 1 || c3 !== 1 || c2 !== 1) { console.error('唯一性断言失败，停下'); process.exit(3); }

  // ——— 从下往上改，行号不串 ———
  lines.splice(289, 1);                         // ② 删 block_order 里的 tab_html_GUBKNW（无尾逗号）
  lines[288] = lines[288].replace(/,\s*$/, ''); // ② 前一项去尾逗号
  lines.splice(276, 8);                         // ② 删 tab_html_GUBKNW 整块（277–284 行）
  lines[275] = lines[275].replace(/,\s*$/, ''); // ② fjtD4a 收尾去逗号（它成了最后一个 block）
  lines[273] = lines[273].replace('"page": "privacy-policy"', '"page": "return-policy"');           // ①
  lines[176] = lines[176].replace('Return within <strong>30 days<\\/strong> of purchase',
    'Return within <strong>30 days<\\/strong> of receiving your order');                           // ④
  lines[153] = lines[153].replace('"page_delivery": "shipping-delivery"', '"page_delivery": "shipping-policy"'); // ③

  const after = lines.join('\n');

  // ——— 改后校验：JSON 合法性 + 结构 ———
  let json;
  try { json = JSON.parse(after); } catch (e) { console.error('改后 JSON 不合法：', e.message); process.exit(4); }
  const sections = json.sections || {};
  const tabs = sections.tabs || sections.main_product_tabs || null;
  const leaks = [['wash-care', after.indexOf('wash-care')], ['shipping-delivery', after.indexOf('shipping-delivery')],
    ['"page": "privacy-policy"', after.indexOf('"page": "privacy-policy"')], ['12-26', after.indexOf('12-26')],
    ['3-6 days', after.indexOf('3-6 days')]];
  for (const [k, pos] of leaks) if (pos !== -1) { console.error(`改后仍残留 ${k}`); process.exit(5); }

  const blk = json.sections && json.sections.main && json.sections.main.blocks ? json.sections.main.blocks : null;
  const tabsSection = Object.values(sections).find(s => s && s.blocks && s.blocks.tab_html_fjtD4a);
  const order = tabsSection ? tabsSection.block_order : null;
  const orderLen = order ? order.length : -1;
  const retTab = tabsSection && tabsSection.blocks.tab_html_fjtD4a.settings;
  console.log(`结构校验：tab 区 block_order 长度=${orderLen}（期望 3）；Return Policies tab.page=${retTab ? retTab.page : 'N/A'}`);
  if (orderLen !== 3 || !retTab || retTab.page !== 'return-policy') { console.error('结构校验失败'); process.exit(6); }

  // 差异行数（应只有 4 处改动 + 删 8 行 + 2 处去逗号）
  const b = before.split('\n'), a = after.split('\n');
  console.log(`行数：改前 ${b.length - 1} → 改后 ${a.length - 1}（应 -9：删空 tab 块 8 行 + block_order 1 行）；字节：${before.length} → ${after.length}`);
  console.log('\n=== 改动后关键片段 ===');
  a.forEach((l, i) => {
    if (/page_delivery|Return Policies|"page": "return-policy"|content_devivery|content_return|block_order|tab_html_fjtD4a/.test(l)) {
      console.log(`  ${String(i + 1).padStart(4)}: ${l.trim().slice(0, 160)}`);
    }
  });

  fs.writeFileSync(path.join(__dirname, 'p0-before-product.json'), before, 'utf8');
  fs.writeFileSync(path.join(__dirname, 'p0-after-product.json'), after, 'utf8');

  if (!APPLY) {
    console.log('\n[dry-run] 未写店。确认无误后加 --apply。');
    return;
  }
  const res = await putAsset(COPY, 'templates/product.json', after);
  console.log(`\n[apply] 已写副本 ${COPY} → ${res.size} bytes @ ${res.updated_at}`);

  // ——— 回读 4 条 ———
  const back = await fetchAsset(COPY, 'templates/product.json');
  const bj = JSON.parse(back.value);
  const ts = Object.values(bj.sections).find(s => s && s.blocks && s.blocks.tab_html_fjtD4a);
  const mainBlk = bj.sections.main.blocks;
  const checks = [
    ['① Return Policies tab → return-policy', ts && ts.blocks.tab_html_fjtD4a.settings.page === 'return-policy'],
    ['② Custom tab(wash-care) 已删，block_order=3', !ts.blocks.tab_html_GUBKNW && ts.block_order.length === 3],
    ['③ product_delivery_return page_delivery → shipping-policy', mainBlk.product_delivery_return_YGMXYQ.settings.page_delivery === 'shipping-policy'],
    ['④ 时效 10–17 且退货 30 天(按政策页措辞)', /10–17 business days/.test(mainBlk.delivery_return_jwgTaG.settings.content_devivery) && /30 days<\/*strong\*> of receiving your order/.test(mainBlk.delivery_return_jwgTaG.settings.content_return)]
  ];
  let pass = 0;
  for (const [label, ok] of checks) { console.log(`${ok ? '✅' : '❌'} ${label}`); if (ok) pass++; }
  // live 未动
  const live2 = await fetchAsset(MAIN, 'templates/product.json');
  console.log(`${live2.size === live.size && live2.value === live.value ? '✅' : '❌'} live main 未变（${live2.size} bytes）`);
  fs.writeFileSync(path.join(__dirname, 'p0-apply-result.json'), JSON.stringify({
    appliedAt: new Date().toISOString(), copy: COPY, main: MAIN,
    beforeSize: before.length, afterSize: back.size, readback: checks.map(([l, ok]) => ({ check: l, pass: ok })),
    liveUnchanged: live2.value === live.value, allPass: pass === 4 && live2.value === live.value
  }, null, 2), 'utf8');
  process.exit(pass === 4 ? 0 : 7);
})().catch(e => { console.error(e); process.exit(1); });
