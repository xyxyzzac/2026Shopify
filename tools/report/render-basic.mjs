// 备用汇报渲染（不调用模型）：Claude 与 DeepSeek 都失败时使用，保证每次都有汇报。
// 用法：node tools/report/render-basic.mjs <raw.json> <out.md>
import fs from 'node:fs';

const [src, out] = process.argv.slice(2);
const r = JSON.parse(fs.readFileSync(src, 'utf8'));
const bj = (iso) => (iso ? new Date(new Date(iso).getTime() + 8 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') : '-');
const L = [];
L.push(`# 每日汇报（基础版）· ${bj(r.generatedAt)}`);
L.push(`时间窗：${bj(r.windowStart)} → ${bj(r.windowEnd)}（北京时间）`);
L.push('', '> ⚠️ 本次模型生成失败，以下为脚本直接生成的基础版：没有问题分类和建议动作，邮件只列原标题。', '');
L.push('## 一、需要你处理的事');
const todo = [];
for (const s of r.stores) {
  for (const t of s.mail.customerThreads) if (t.match !== 'email') todo.push(`🟠 ${s.label} ${t.orders[0].name}：订单号对得上但发件邮箱不是下单邮箱，回复前需核实身份`);
  for (const o of s.shipping?.flagged || []) todo.push(`🟠 ${s.label} ${o.name}：${o.flags.join('；')}`);
}
for (const e of r.errors) todo.push(`⚠️ ${e}`);
L.push(...(todo.length ? todo.map((x) => `- ${x}`) : ['- 暂无']), '');
L.push('## 二、邮件情况（只列真实下单客户）');
for (const s of r.stores) {
  L.push(`### ${s.label}`, '', '| 订单号 | 客户 | 来信时间 | 邮件标题 | 订单 / 物流现状 |', '|---|---|---|---|---|');
  for (const t of s.mail.customerThreads) {
    const o = t.orders[0];
    const ship = o.shipment ? `${o.shipment.carrier || ''} ${o.shipment.tracking || '无单号'}，已发货 ${o.transitBizDays ?? '-'} 个工作日` : '未发货';
    L.push(`| ${o.name} | ${o.initials} | ${bj(t.date)} | ${t.subject.replace(/\|/g, '/').slice(0, 60)} | ${o.financial} / ${o.fulfillment}，${ship} |`);
  }
  if (!s.mail.customerThreads.length) L.push('| — | — | — | 本时段无下单客户来信 | — |');
  L.push('', `另有非客户来信 ${s.mail.nonCustomer.count} 封（未匹配到订单，不列出）`, '');
}
L.push('## 三、订单发货情况');
for (const s of r.stores) {
  const sh = s.shipping;
  L.push(`### ${s.label}`);
  if (!sh) { L.push('- 订单数据获取失败', ''); continue; }
  L.push(`- 本时段新订单 ${sh.newInWindow.length} 单${sh.newInWindow.length ? '：' + sh.newInWindow.join('、') : ''}`);
  L.push(`- 本时段新发货 ${sh.shippedInWindow.length} 单；本时段妥投 ${sh.deliveredInWindow.length} 单`);
  const unf = sh.orders.filter((o) => !o.shipment && !o.cancelled);
  L.push(`- 未发货 ${unf.length} 单${unf.length ? '：' + unf.map((o) => `${o.name}（${o.ageBizDays} 个工作日）`).join('、') : ''}`);
  L.push(`- 近 30 天 ${sh.last30d} 单；发货状态 ${JSON.stringify(sh.byFulfillment)}；付款状态 ${JSON.stringify(sh.byFinancial)}`);
  L.push(`- 在途较久（超 ${s.sla.deliverBizDays} 个工作日）${sh.longTransit.length} 单${sh.longTransit.length ? '：' + sh.longTransit.map((o) => `${o.name}（${o.carrier || ''} ${o.tracking || ''}）`).join('、') : ''}`);
  L.push(`- ${sh.deliveryDataNote}`, '');
}
L.push('## 四、数据说明', `- 生成时间 ${bj(r.generatedAt)}；原始数据 ${src}`);
fs.writeFileSync(out, L.join('\n'));
console.log('REPORT_OK ' + out);
