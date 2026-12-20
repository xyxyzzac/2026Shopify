// 只读：把 shopPolicies JSON 转纯文本（每条政策一个 .txt），并打印摘要。用法：node policy-text.mjs <policies.json> <outdir>
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const [inp, outdir] = process.argv.slice(2);
const data = JSON.parse(fs.readFileSync(inp, 'utf8'));
const shop = data.shop;
export function h2t(html) {
  return html
    .replace(/<\s*(script|style)[^>]*>[\s\S]*?<\/\s*\1\s*>/gi, '')
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\s*\/(p|div|h[1-6]|li|tr|table|ul|ol|section)\s*>/gi, '\n')
    .replace(/<\s*(td|th)[^>]*>/gi, ' | ')
    .replace(/<\s*li[^>]*>/gi, '- ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&ndash;/g, '–').replace(/&mdash;/g, '—').replace(/&rsquo;/g, '’').replace(/&lsquo;/g, '‘')
    .replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”').replace(/&euro;/g, '€').replace(/&#39;/g, "'").replace(/&quot;/g, '"')
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
console.log(`shop=${shop.name} currency=${shop.currencyCode} shipsToCountries=${shop.shipsToCountries.length}`);
for (const p of shop.shopPolicies) {
  const t = h2t(p.body || '');
  const sha = crypto.createHash('sha256').update(p.body || '', 'utf8').digest('hex').slice(0, 16);
  const f = path.join(outdir, `policy-${p.type}.txt`);
  fs.writeFileSync(f, t, 'utf8');
  console.log(`${p.type}\tid=${p.id}\tupdated=${p.updatedAt}\tbodyBytes=${Buffer.byteLength(p.body || '')}\tsha16=${sha}\ttextLines=${t.split('\n').length}`);
}
