// D19 只读：从 shopPolicies 里取 SHIPPING_POLICY 原文落盘（含纯文本），并统计关键词
const fs = require('fs');
const OUTDIR = 'stores/wardrobeclear/data/店铺/shipping-policy-D19-2026-11-24';

const j = JSON.parse(fs.readFileSync(`${OUTDIR}/wc-policies.json`, 'utf8'));
const pols = j.policies?.json?.data?.shop?.shopPolicies || [];
const sp = pols.find((p) => p.type === 'SHIPPING_POLICY');
if (!sp) { console.log('NO SHIPPING_POLICY'); process.exit(1); }

const body = sp.body || '';
fs.writeFileSync(`${OUTDIR}/wc-shipping-policy.html`, body, 'utf8');
const plain = body.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|div|h\d)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();
fs.writeFileSync(`${OUTDIR}/wc-shipping-policy.txt`, plain, 'utf8');

console.log('title:', sp.title, '| updatedAt:', sp.updatedAt);
console.log('html bytes:', Buffer.byteLength(body, 'utf8'), '| plain chars:', plain.length);
console.log('---- 原文（纯文本） ----');
console.log(plain);
console.log('---- 关键词统计 ----');
for (const kw of ['worldwide', 'Worldwide', 'world wide', 'countries', 'country', 'United States', 'Europe', 'Express', '$6.99', '$30', '10–17', '10-17', 'business days', '全球', '世界', '国家', '地区', 'everywhere']) {
  const n = (plain.match(new RegExp(kw.replace(/[$–]/g, (m) => '\\' + m), 'g')) || []).length;
  if (n) console.log(`  ${kw}: ${n}`);
}
fs.writeFileSync(`${OUTDIR}/wc-shipping-policy-meta.json`, JSON.stringify({ title: sp.title, updatedAt: sp.updatedAt, url: sp.url, htmlBytes: Buffer.byteLength(body, 'utf8'), plainChars: plain.length }, null, 1), 'utf8');
