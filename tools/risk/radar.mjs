// 拒付雷达核心：把「客户来信 × 订单发货时效 × 已回复记录 × Shopify 风控」合成一张分级风险清单。
// 只读、纯计算：输入是 tools/report/collect.mjs 产出的单店结果；不联网、不写店铺、不发信。
// 分级：C = 今天必须处理（拒付前兆）/ B = 24 小时内处理 / A = 观察
import fs from 'node:fs';
import path from 'node:path';
import { STORE_PROMISES, transitPromise, deliveryBand, bizDaysBetween } from '../lib/promises.mjs';

// 来信风险词（英 / 西 / 法 / 德 / 意 / 葡 基本说法）。命中只代表「需要人看」，不是结论。
const KW = {
  dispute: /charge ?back|dispute|my bank|the bank|paypal (claim|case)|file a claim|fraud|scam|unauthori[sz]ed|didn'?t authori[sz]e|lawyer|attorney|\bbbb\b|police|contracargo|estafa|fraude|arnaque|litige|betrug|r[üu]ckbuchung|truffa|frode/i,
  notReceived: /never (got|received|arrived|came)|not (yet )?(received|arrived|delivered)|haven'?t (got|received)|didn'?t (get|receive)|where is my|no (update|tracking|scans?|carrier scans?)|tracking (not found|doesn'?t work|not working|not updat)|not found|lost (package|parcel|order)|still waiting|no (he|ha) (recibido|llegado)|sin (actualizaci[oó]n|noticias)|ninguna actualizaci[oó]n|pas (encore )?re[çc]u|nicht (erhalten|angekommen)|non (ho )?ricevuto|n[ãa]o recebi/i,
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
    if (!it.level || RANK[lvl] > RANK[it.level]) it.level = lvl;
    if (reason && !it.reasons.includes(reason)) it.reasons.push(reason);
    if (action && !it.actions.includes(action)) it.actions.push(action);
  };

  // 1) 逐单：时效、发货、风控
  for (const o of S.shipping?.orders || []) {
    if (o.cancelled) continue;
    const v = view(o);
    if (v.band === 'overdue') bump(item(o), 'B', `已超承诺运输上限（${v.transit}/${v.promise.max} 个工作日，${v.promise.group}），后台无妥投回传`, '先查 17track；未妥投就主动发安抚邮件（草稿待批），客户再来信直接给退款/补发方案');
    else if (v.band === 'due') bump(item(o), 'A', `临近承诺运输上限（${v.transit}/${v.promise.max} 个工作日，${v.promise.group}）`, '查 17track，卡住就提前主动告知客户');
    if (!o.shipment && !['REFUNDED', 'VOIDED'].includes(o.financial)) {
      if (o.ageBizDays > P.processBizDays) bump(item(o), 'B', `超对客处理时效未发货（已 ${o.ageBizDays} 个工作日，政策页承诺 ${P.processBizDays}）`, '今天发出或主动告知延误');
      else if (o.ageBizDays > P.shipSlaBizDays) bump(item(o), 'A', `超内部发货 SLA（已 ${o.ageBizDays} 个工作日，内部要求 ${P.shipSlaBizDays}）`, '催仓库今天发');
      if (['CANCEL', 'INVESTIGATE'].includes(o.riskRecommendation)) bump(item(o), 'B', `Shopify 风控建议 ${o.riskRecommendation}，尚未发货`, '发货前核实（地址/邮箱/IP 是否一致）；可疑就退款取消，避免欺诈拒付');
    } else if (o.riskRecommendation === 'CANCEL') {
      bump(item(o), 'A', 'Shopify 风控建议 CANCEL 但已发货', '留意钱海欺诈通知（TC40/SAFE）；一出现就全额退款');
    }
  }

  // 2) 来信：按发件人归并，看风险词和是否已回复
  const bySender = new Map();
  for (const t of S.mail?.radarThreads || S.mail?.customerThreads || []) {
    if (!bySender.has(t.from)) bySender.set(t.from, []);
    bySender.get(t.from).push(t);
  }
  for (const [from, mails] of bySender) {
    mails.sort((a, b) => new Date(a.date) - new Date(b.date));
    const last = mails[mails.length - 1];
    const o = (last.orders || []).slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
    if (!o) continue;
    const it = item(o);
    it.mails += mails.length;
    if (!it.lastMailAt || new Date(last.date) > new Date(it.lastMailAt)) it.lastMailAt = last.date;
    for (const m of mails) for (const tag of (m.riskTags || tagMail(`${m.subject}\n${m.excerpt}`))) it.tags.add(tag);
    const replied = sentIndex.some((s) => s.to.includes(from) && new Date(s.date) > new Date(last.date));
    it.replied = replied;
    const late = ['due', 'overdue'].includes(it.band);
    if (['REFUNDED', 'VOIDED'].includes(o.financial)) {
      // 已全额退款：风险基本化解，只保留观察（极少数客户退款后仍会去发卡行拒付，留意钱海通知）
      if (!replied) bump(it, 'B', '已全额退款，但客户来信尚未回复', '回复告知已退款与到账时间（up to 7 business days）');
      else bump(it, 'A', '已全额退款', '留意钱海拒付/欺诈通知');
      continue;
    }
    if (it.tags.has('dispute')) bump(it, 'C', '来信提到拒付 / 银行 / 欺诈 / 投诉', '今天起草全额退款或补发方案报老板批，不争辩、不拖');
    if (it.tags.has('notReceived') || it.tags.has('refund')) {
      if (late) bump(it, 'C', '说没收到货或要退款，且已到/超过承诺时效', '查 17track；未妥投建议直接退款或补发（报批）——这类最容易变成「未收到货」拒付');
      else bump(it, 'B', '说没收到货或要退款（仍在承诺时效内）', '回复单号 + 17track 链接 + 按目的地时效（草稿待批）');
    }
    if (it.tags.has('quality')) bump(it, 'B', '质量 / 尺码 / 货不对板', '按政策页给退款或换货方案（草稿待批）');
    if (!replied && mails.length >= 2) bump(it, 'C', `连续来信 ${mails.length} 封未回复`, '今天必须回复（草稿待批）');
    else if (!replied) bump(it, 'B', '来信未回复', '起草回复（草稿待批）');
    if (last.match === 'order-number-email-mismatch') bump(it, 'B', '发件邮箱与下单邮箱不一致', '回复前核实身份，只给通用答复');
  }

  const list = [...items.values()].filter((x) => x.level)
    .map((x) => ({ ...x, tags: [...x.tags] }))
    .sort((a, b) => RANK[b.level] - RANK[a.level] || String(b.lastMailAt || '').localeCompare(String(a.lastMailAt || '')));
  const counts = { C: 0, B: 0, A: 0 };
  list.forEach((x) => counts[x.level]++);
  return {
    generatedAt: now.toISOString(), counts, items: list,
    note: '已回复 = IMAP 已发送箱 + 本地 sent/ 落档任一命中；风险词命中只代表需要人看。时效按两店线上政策页（tools/lib/promises.mjs）。',
  };
}

const bj = (iso) => (iso ? new Date(new Date(iso).getTime() + 8 * 3600e3).toISOString().slice(5, 16).replace('T', ' ') : '-');
export function radarMarkdown(label, radar, { maxA = 8 } = {}) {
  const L = [`### ${label} · 拒付雷达（C ${radar.counts.C} / B ${radar.counts.B} / A ${radar.counts.A}）`, ''];
  if (!radar.items.length) return [...L, '无风险项。', ''].join('\n');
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
