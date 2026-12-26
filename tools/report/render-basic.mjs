// 备用汇报渲染（不调用模型）：在本地生成，不依赖模型登录状态。
// 用法：node tools/report/render-basic.mjs <raw.json> <out.md>
import fs from 'node:fs';

const [src, out] = process.argv.slice(2);
const r = JSON.parse(fs.readFileSync(src, 'utf8'));
const bj = (iso) => (iso ? new Date(new Date(iso).getTime() + 8 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') : '-');
const L = [];
L.push(`# 每日汇报· ${bj(r.generatedAt)}`);
L.push(`时间窗：${bj(r.windowStart)} → ${bj(r.windowEnd)}（北京时间）`);
L.push('', '> 脚本核算；回复状态仅按收件人和时间推断。发送、退款、补发均需人工批准。', '');
L.push('## 一、需要你处理的事');
const todo = [];
for (const s of r.stores) {
  // 拒付雷达（C = 今天必须处理 / B = 24 小时内）；A 级只在第三部分给数量
  for (const x of s.radar?.items || []) {
    if (x.level === 'A') continue;
    todo.push(`${x.level === 'C' ? '🔴' : '🟠'} ${s.label} ${x.order}（${x.initials}）：${x.reasons.join('；')} → ${x.actions[0] || ''}`);
  }
  for (const t of s.mail.customerThreads) if (t.match !== 'email') todo.push(`🟠 ${s.label} UID ${t.uid}：身份或订单待核实`);
  for (const o of s.shipping?.flagged || []) todo.push(`🟠 ${s.label} ${o.name}：${o.flags.join('；')}`);
}
if (r.errors.length) todo.push(`⚠️ 采集有 ${r.errors.length} 项错误，详见本机采集记录；本期不是完整数据。`);
const todoU = [...new Set(todo)].sort((a,b)=>Number(b.startsWith('🔴'))-Number(a.startsWith('🔴'))); // 同一客户多封来信会产生重复行
L.push(...(todoU.length ? todoU.map((x) => `- ${x}`) : ['- 暂无']), '');
L.push('## 二、邮件情况（只列真实下单客户）');
for (const s of r.stores) {
  L.push(`### ${s.label}`, '', '| 订单号 | 客户 | 来信时间 | 风险标签 | 订单 / 物流现状 |', '|---|---|---|---|---|');
  for (const t of s.mail.customerThreads) {
    if (t.match !== 'email' || t.orders.length !== 1) {
      L.push(`| 待核实 | — | ${bj(t.date)} | UID ${t.uid} | 先核实身份及订单 |`);
      continue;
    }
    const o = t.orders[0];
    const ship = o.shipment ? `${o.shipment.carrier || ''} ${o.shipment.tracking || '无单号'}，已发货 ${o.transitBizDays ?? '-'} 个工作日` : '未发货';
    L.push(`| ${o.name} | ${o.initials} | ${bj(t.date)} | ${t.riskTags?.join('、') || '常规咨询'} | ${o.financial} / ${o.fulfillment}，${ship} |`);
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
  const row = (o) => `${o.name}（${o.transitBizDays}/${o.promiseMax ?? '?'} 个工作日，${o.carrier || ''} ${o.tracking || ''}）`;
  L.push(`- 已超政策页运输上限（按收货国家分档）${sh.longTransit.length} 单${sh.longTransit.length ? '：' + sh.longTransit.map(row).join('、') : ''}`);
  if (sh.dueSoon) L.push(`- 临近上限（≤2 个工作日）${sh.dueSoon.length} 单${sh.dueSoon.length ? '：' + sh.dueSoon.slice(0, 12).map(row).join('、') + (sh.dueSoon.length > 12 ? ' 等' : '') : ''}`);
  if (s.radar) L.push(`- 拒付雷达：C ${s.radar.counts.C} / B ${s.radar.counts.B} / A ${s.radar.counts.A}（C/B 已列在第一部分）`);
  L.push(`- ${sh.deliveryDataNote}`, '');
}
L.push('## 四、数据说明', `- 生成时间 ${bj(r.generatedAt)}`);
fs.writeFileSync(out, L.join('\n'));
console.log('REPORT_OK ' + out);
