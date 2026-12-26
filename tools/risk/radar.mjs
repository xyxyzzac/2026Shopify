// 拒付雷达核心：把「客户来信 × 订单发货时效 × 已回复记录 × Shopify 风控」合成一张分级风险清单。
// 只读、纯计算：输入是 tools/report/collect.mjs 产出的单店结果；不联网、不写店铺、不发信。
// 分级：C = 今天必须处理（拒付前兆）/ B = 24 小时内处理 / A = 观察
import fs from 'node:fs';
import path from 'node:path';
import { STORE_PROMISES, transitPromise, deliveryBand, bizDaysBetween } from '../lib/promises.mjs';

// 来信风险词（英 / 西 / 法 / 德 / 意 / 葡 基本说法）。命中只代表「需要人看」，不是结论。
const KW = {
  dispute: /charge ?back|dispute|my bank|the bank|paypal (claim|case)|file a claim|fraud|scam|unauthori[sz]ed|didn'?t authori[sz]e|lawyer|attorney|\bbbb\b|police|contracargo|estafa|fraude|arnaque|litige|betrug|r[üu]ckbuchung|truffa|frode/i,
  notReceived: /lost order|stuck in customs|delivery photo|no package|still haven[’']?t arrived|no lo he recibido|never (got|received|arrived|came)|not (yet )?(received|arrived|delivered)|haven'?t (got|received)|didn'?t (get|receive)|where is my|no (update|tracking|scans?|carrier scans?)|tracking (not found|doesn'?t work|not working|not updat)|not found|lost (package|parcel|order)|still waiting|no (he|ha) (recibido|llegado)|sin (actualizaci[oó]n|noticias)|ninguna actualizaci[oó]n|pas (encore )?re[çc]u|nicht (erhalten|angekommen)|non (ho )?ricevuto|n[ãa]o recebi/i,
  refund: /refund|money back|reembols|devoluci[oó]n|rembours|r[üu]ckerstattung|rimbors|cancel/i,
  quality: /wrong (size|item|colou?r)|damaged|defect|broken|too (small|big|large|tight|short|long)|poor quality|fake|not as (described|pictured|shown)|doesn'?t (fit|match)|ripped|torn|\bholes?\b/i,
};
export function tagMail(text = '') {
  return Object.keys(KW).filter((k) => KW[k].test(text));
}

// 本地已发落档：stores/<店>/data/售后/sent/**/*.json（发信脚本每发一封落一份，字段 to / sentAt）
export function loadLocalSent(root, store) {
  const out = [];
  const walk = (d) => {
    if (!fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.json')) {
        try {
          const j = JSON.parse(fs.readFileSync(p, 'utf8'));
          if (j.sentAt && j.to) out.push({ to: [].concat(j.to).map((t) => String(t).toLowerCase()), date: j.sentAt, src: 'local' });
        } catch { /* 坏文件跳过 */ }
      }
    }
  };
  walk(path.join(root, 'stores', store, 'data', '售后', 'sent'));
  return out;
}

// 邮件明确写出的订单优先；不能唯一定位时，不把退款或物流建议指向最近一单。
export function matchOrders(t) {
  const orders = t.orders || [];
  const key = x => String(x).toLowerCase().replace(/^#/, '');
  const refs = (t.refs || []).map(key);
  if (!refs.length) return orders.length === 1 ? orders : [];
  const hits = orders.filter(o => refs.some(r => key(o.name) === r ||
    (/^\d+$/.test(r) && key(o.name).replace(/^\D+/, '') === r)));
  return hits.length === 1 && refs.every(r => key(hits[0].name) === r ||
    (/^\d+$/.test(r) && key(hits[0].name).replace(/^\D+/, '') === r)) ? hits : [];
}

const RANK = { C: 3, B: 2, A: 1 };

export function buildRadar(S, now = new Date(), sentIndex = []) {
  const P = STORE_PROMISES[S.store] || { processBizDays: 3, shipSlaBizDays: 2 };
  const items = new Map();
  const view = (o) => {
    const promise = transitPromise(o.country);
    const shippedAt = o.shipment?.shippedAt ? new Date(o.shipment.shippedAt) : null;
    const delivered = !!o.shipment?.deliveredAt;
    const transit = shippedAt && !delivered ? bizDaysBetween(shippedAt, now) : null;
    return { promise, transit, band: deliveryBand(transit, promise.max), delivered };
  };
  const item = (o) => {
    if (!items.has(o.name)) {
      const v = view(o);
      items.set(o.name, {
        order: o.name, initials: o.initials, country: o.country, level: null, reasons: [], actions: [],
        mails: 0, lastMailAt: null, replied: null, tags: new Set(),
        fulfillment: o.fulfillment, financial: o.financial, risk: o.riskRecommendation || null,
        tracking: o.shipment?.tracking || null, carrier: o.shipment?.carrier || null,
        transitBizDays: v.transit, promiseGroup: v.promise.group, promiseMax: v.promise.max, band: v.band,
      });
    }
    return items.get(o.name);
  };
  const bump = (it, lvl, reason, action) => {
    const higher = !it.level || RANK[lvl] > RANK[it.level];
    if (higher) it.level = lvl;
    if (reason && !it.reasons.includes(reason)) it.reasons.push(reason);
    if (action && !it.actions.includes(action)) it.actions[higher ? 'unshift' : 'push'](action);
  };

  // 1) 逐单：时效、发货、风控
  for (const o of S.shipping?.orders || []) {
    if (o.cancelled || ['REFUNDED','VOIDED'].includes(o.financial)) continue;
    const v = view(o);
    if (v.band === 'overdue') bump(item(o), 'B', `已超承诺运输上限（${v.transit}/${v.promise.max} 个工作日，${v.promise.group}），后台无妥投回传`, '先查物流，核实未妥投后起草安抚或补发方案报批');
    else if (v.band === 'due') bump(item(o), 'A', `临近承诺运输上限（${v.transit}/${v.promise.max} 个工作日，${v.promise.group}）`, '查 17track，卡住就提前主动告知客户');
    if (!o.shipment && !['REFUNDED', 'VOIDED'].includes(o.financial)) {
      if (o.ageBizDays > P.processBizDays) bump(item(o), 'B', `超对客处理时效未发货（已 ${o.ageBizDays} 个工作日，政策页承诺 ${P.processBizDays}）`, '今天发出或主动告知延误');
      else if (o.ageBizDays >= P.shipSlaBizDays) bump(item(o), 'A', `已到内部发货期限（已 ${o.ageBizDays} 个工作日，内部要求 ${P.shipSlaBizDays}）`, '催仓库今天发');
      if (['CANCEL', 'INVESTIGATE'].includes(o.riskRecommendation)) bump(item(o), 'B', `Shopify 风控建议 ${o.riskRecommendation}，尚未发货`, '发货前核实（地址/邮箱/IP 是否一致）；可疑则暂停并报批');
    } else if (o.riskRecommendation === 'CANCEL') {
      bump(item(o), 'A', 'Shopify 风控建议 CANCEL 但已发货', '留意钱海欺诈通知（TC40/SAFE）；核实交易与争议状态后报批');
    }
  }

  // 2) 以订单与发件人双键归并，分开保留无法确认订单的来信。
  const groups = new Map(), review = [];
  for (const t of S.mail?.radarThreads || S.mail?.customerThreads || []) {
    const [o] = matchOrders(t);
    if (!o || t.match === 'order-number-email-mismatch') {
      review.push({ uid: t.uid, date: t.date, level: t.riskTags?.includes('dispute') ? 'C' : 'B' });
      continue;
    }
    const key = JSON.stringify([t.from, o.name]);
    if (!groups.has(key)) groups.set(key, { o, from: t.from, mails: [] });
    groups.get(key).mails.push(t);
  }
  for (const { o, from, mails } of groups.values()) {
    mails.sort((a, b) => new Date(a.date) - new Date(b.date));
    const last = mails.at(-1);
    const it = item(o);
    it.mails += mails.length;
    if (!it.lastMailAt || new Date(last.date) > new Date(it.lastMailAt)) it.lastMailAt = last.date;
    for (const m of mails) for (const tag of (m.riskTags || tagMail(`${m.subject}\n${m.excerpt}`))) it.tags.add(tag);
    const replied = sentIndex.some((s) => s.to.includes(from) && new Date(s.date) > new Date(last.date));
    it.replied = it.replied !== false && replied;
    const pending = mails.filter(m => !sentIndex.some(s => s.to.includes(from) && new Date(s.date) > new Date(m.date)));
    if (it.tags.has('dispute')) bump(it, 'C', '来信提到拒付 / 银行 / 欺诈 / 投诉', '核对支付、退款及争议状态，避免重复退款，立即起草方案报批');
    if (!replied && now - new Date(pending[0]?.date) >= 24 * 3600e3)
      bump(it, 'C', '待回复已满 24 小时', '立即核对邮件线程并起草回复，报批后发送');
    const late = ['due', 'overdue'].includes(it.band);
    if (['REFUNDED', 'VOIDED'].includes(o.financial)) {
      // 已全额退款：风险基本化解，只保留观察（极少数客户退款后仍会去发卡行拒付，留意钱海通知）
      if (!replied) bump(it, 'B', '已退款或撤销，但客户来信尚未回复', '核实实际退款或撤销状态，按本店政策起草说明，待批准');
      else bump(it, 'A', '已退款或撤销', '留意钱海拒付/欺诈通知');
      continue;
    }
    if (it.tags.has('notReceived') || it.tags.has('refund')) {
      if (late) bump(it, 'C', it.band === 'overdue' ? '未收到货或要求退款，已超过承诺时效' : '未收到货或要求退款，临近或达到运输上限', '查 17track；未妥投建议直接退款或补发（报批）——这类最容易变成「未收到货」拒付');
      else bump(it, 'B', '说没收到货或要退款，需核实履约状态', '核实是否已发货及客户诉求，按本店政策拟稿待批');
    }
    if (it.tags.has('quality')) bump(it, 'B', '质量 / 尺码 / 货不对板', '按政策页给退款或换货方案（草稿待批）');
    if (!replied && pending.length >= 2) bump(it, 'C', `连续来信 ${pending.length} 封未回复`, '今天必须回复（草稿待批）');
    else if (!replied) bump(it, 'B', '来信未回复', '起草回复（草稿待批）');

  }

  const list = [...items.values()].filter((x) => x.level)
    .map((x) => ({ ...x, tags: [...x.tags] }))
    .sort((a, b) => RANK[b.level] - RANK[a.level] || String(b.lastMailAt || '').localeCompare(String(a.lastMailAt || '')));
  const counts = { C: 0, B: 0, A: 0 };
  list.forEach((x) => counts[x.level]++);
  return {
    generatedAt: now.toISOString(), counts, items: list, review,
    note: '已回复 = IMAP 已发送箱 + 本地 sent/ 落档按收件人和时间推断，不代表同一线程或已解决；风险词命中只代表需要人看。时效按两店线上政策页（tools/lib/promises.mjs）。',
  };
}

const bj = (iso) => (iso ? new Date(new Date(iso).getTime() + 8 * 3600e3).toISOString().slice(5, 16).replace('T', ' ') : '-');
export function radarMarkdown(label, radar, { maxA = 8 } = {}) {
  const L = [`### ${label} · 拒付雷达（C ${radar.counts.C} / B ${radar.counts.B} / A ${radar.counts.A}）`, ''];
  if (radar.review?.length) L.push('订单或身份待核实：' + radar.review.length + ' 封，禁止据此披露订单或操作退款。');
  if (!radar.items.length) return [...L, '无已定位订单风险项。', ''].join('\n');
  L.push('| 级别 | 订单 | 客户 | 国家 | 原因 | 来信 / 已回复 | 在途 | 建议动作 |', '|---|---|---|---|---|---|---|---|');
  let a = 0;
  for (const x of radar.items) {
    if (x.level === 'A' && ++a > maxA) continue;
    const mail = x.mails ? `${x.mails} 封，最近 ${bj(x.lastMailAt)}；${x.replied ? '已回' : '**未回**'}` : '—';
    const transit = x.transitBizDays != null ? `${x.transitBizDays}/${x.promiseMax}` : (x.fulfillment === 'FULFILLED' ? '已妥投/无数据' : '未发货');
    const icon = { C: '🔴 C', B: '🟠 B', A: '⚪ A' }[x.level];
    L.push(`| ${icon} | ${x.order} | ${x.initials} | ${x.country || '-'} | ${x.reasons.join('；')} | ${mail} | ${transit} | ${x.actions[0] || ''} |`);
  }
  if (a > maxA) L.push('', `另有 A 级 ${a - maxA} 单未列出（见原始 JSON 的 radar.items）。`);
  L.push('');
  return L.join('\n');
}
