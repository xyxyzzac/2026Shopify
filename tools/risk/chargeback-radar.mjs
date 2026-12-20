#!/usr/bin/env node
// 拒付雷达命令行：读 collect.mjs 产出的原始 JSON，输出分级风险清单（只读，不联网）。
// 用法：
//   node tools/risk/chargeback-radar.mjs <collect 输出.json> [--md <输出.md>] [--csv]
//   --csv：把每店清单写到 stores/<店>/data/售后/拒付风险清单.csv（只含订单号 + 首字母，不含邮箱/地址）
// 已回复判断 = JSON 里的 IMAP 已发送箱（新版 collect.mjs 才有）+ 本地 stores/<店>/data/售后/sent/ 落档。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRadar, loadLocalSent, radarMarkdown } from './radar.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2);
const src = args.find((a) => !a.startsWith('--') && a.endsWith('.json'));
if (!src) { console.error('用法：node tools/risk/chargeback-radar.mjs <collect 输出.json> [--md <out.md>] [--csv]'); process.exit(2); }
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };

const raw = JSON.parse(fs.readFileSync(src, 'utf8'));
const at = new Date(raw.generatedAt || Date.now());
const md = [`# 拒付雷达 · 数据时刻 ${new Date(at.getTime() + 8 * 3600e3).toISOString().slice(0, 16).replace('T', ' ')} 北京时间`, '',
  `> 来源：\`${path.relative(root, path.resolve(src)).replace(/\\/g, '/')}\`；脚本：\`tools/risk/chargeback-radar.mjs\`。`, ''];
const csvHead = '数据时刻,店铺,级别,订单号,客户首字母,国家,原因,来信封数,最近来信(北京),已回复,在途工作日,承诺上限,时效状态,建议动作';
const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

for (const S of raw.stores || []) {
  const sent = [...(S.mail?.sentIndex || []), ...loadLocalSent(root, S.store)];
  const radar = buildRadar(S, at, sent);
  md.push(radarMarkdown(S.label, radar));
  if (args.includes('--csv')) {
    const rows = radar.items.map((x) => [at.toISOString(), S.label, x.level, x.order, x.initials, x.country, x.reasons.join('；'), x.mails,
      x.lastMailAt ? new Date(new Date(x.lastMailAt).getTime() + 8 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') : '',
      x.mails ? (x.replied ? '是' : '否') : '', x.transitBizDays ?? '', x.promiseMax, x.band ?? '', x.actions.join('；')].map(esc).join(','));
    const out = path.join(root, 'stores', S.store, 'data', '售后', '拒付风险清单.csv');
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, '\ufeff' + [csvHead, ...rows].join('\r\n') + '\r\n');
    md.push(`CSV：\`${path.relative(root, out).replace(/\\/g, '/')}\`（${rows.length} 行）`, '');
  }
}
const text = md.join('\n');
const mdOut = opt('--md');
if (mdOut) { fs.mkdirSync(path.dirname(mdOut), { recursive: true }); fs.writeFileSync(mdOut, text); console.log(`MD=${mdOut}`); }
else console.log(text);
