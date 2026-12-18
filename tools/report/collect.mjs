// 每日汇报数据收集（只读）：两店邮箱来信 × Shopify 订单匹配 + 近 30 天发货状况。
// 用法：node tools/report/collect.mjs [--hours 24] [--out <file>]
//   不传 --hours 时，时间窗从上次成功汇报（.tools/report-state.json）开始，首次默认 24 小时。
// 输出含客户邮箱与邮件摘录，只写到 .tools/reports-raw/（已在 .gitignore 中），不入库。
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { storeQuery } from '../store-query.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const require = createRequire(path.join(root, 'tools', 'package.json'));
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');

// 发货时效口径（AGENTS.md「单一事实来源」：两店口径不可混用）
const SHOPS = [
  { store: 'wardrobeclear', label: 'WardrobeClear', mailbox: 'support@wardrobeclear.com',
    processBizDays: 2, deliverBizDays: 17, ownDomains: ['wardrobeclear.com'] },
  { store: 'tz10ag-fj', label: 'Glomyx', mailbox: 'support@glomyx.com',
    processBizDays: 3, deliverBizDays: 13, ownDomains: ['glomyx.com'] },
];
const SYSTEM_SENDER = /(no-?reply|mailer-daemon|postmaster|notifications?@|@shopify\.com|@tiktok|@facebookmail|@google\.com)/i;

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const statePath = path.join(root, '.tools', 'report-state.json');
const state = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : {};
const now = new Date();
const hours = arg('--hours');
const windowStart = hours ? new Date(now - Number(hours) * 3600e3)
  : state.lastSuccessAt ? new Date(state.lastSuccessAt) : new Date(now - 24 * 3600e3);

const mask = (s = '') => s
  .replace(/\b(?:\d[ -]?){13,19}\b/g, '[CARD]')
  .replace(/\+?\d[\d\s().-]{8,}\d/g, '[PHONE]');
const stripQuoted = (t = '') => {
  const cut = t.search(/^(On .{5,120} wrote:|-{2,}\s*Original Message|From: .+)$/im);
  return (cut > 0 ? t.slice(0, cut) : t).split(/\r?\n/).filter((l) => !/^\s*>/.test(l)).join('\n').trim();
};
const initials = (a) => (a ? `${(a.firstName || '?')[0]}.${(a.lastName || '?')[0]}.`.toUpperCase() : '?');
function bizDaysBetween(a, b) {
  let d = 0; const x = new Date(a);
  while (x < b) { x.setUTCDate(x.getUTCDate() + 1); const w = x.getUTCDay(); if (w && w !== 6 && x <= b) d++; }
  return d;
}

const ORDER_FIELDS = `name createdAt email cancelledAt displayFinancialStatus displayFulfillmentStatus
  totalPriceSet { shopMoney { amount currencyCode } }
  shippingAddress { firstName lastName countryCodeV2 }
  billingAddress { firstName lastName }
  lineItems(first: 5) { nodes { title quantity } }
  fulfillments(first: 5) { status displayStatus createdAt inTransitAt deliveredAt estimatedDeliveryAt
    trackingInfo(first: 2) { number company url } }`;

function slimOrder(o, shop) {
  const f = (o.fulfillments || []).slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  const t = f?.trackingInfo?.[0];
  const created = new Date(o.createdAt);
  const shippedAt = f ? new Date(f.createdAt) : null;
  const ageBiz = bizDaysBetween(created, now);
  const flags = [];
  if (o.cancelledAt) flags.push('已取消');
  if (!o.cancelledAt && !f && ageBiz > shop.processBizDays) flags.push(`超处理时效未发货（已 ${ageBiz} 个工作日，承诺 ${shop.processBizDays}）`);
  const transitBiz = f && !f.deliveredAt && shippedAt ? bizDaysBetween(shippedAt, now) : null;
  if (f && !t?.number) flags.push('已发货但无物流单号');
  return {
    name: o.name, createdAt: o.createdAt, initials: initials(o.shippingAddress || o.billingAddress),
    country: o.shippingAddress?.countryCodeV2 || null,
    total: `${o.totalPriceSet?.shopMoney?.amount} ${o.totalPriceSet?.shopMoney?.currencyCode}`,
    financial: o.displayFinancialStatus, fulfillment: o.displayFulfillmentStatus, cancelled: !!o.cancelledAt,
    items: (o.lineItems?.nodes || []).map((l) => `${l.title} ×${l.quantity}`),
    shipment: f ? { status: f.displayStatus, shippedAt: f.createdAt, inTransitAt: f.inTransitAt, deliveredAt: f.deliveredAt,
      eta: f.estimatedDeliveryAt, carrier: t?.company || null, tracking: t?.number || null, url: t?.url || null } : null,
    ageBizDays: ageBiz, transitBizDays: transitBiz, flags,
  };
}

async function fetchMail(shop, creds) {
  const client = new ImapFlow({ host: creds.host, port: creds.port, secure: true,
    auth: { user: shop.mailbox, pass: creds.accounts[shop.mailbox] }, logger: false, tls: { rejectUnauthorized: false } });
  await client.connect();
  const lock = await client.getMailboxLock('INBOX');
  const out = [];
  const skipped = [];
  try {
    const uids = (await client.search({ since: new Date(windowStart.getTime() - 864e5) }, { uid: true })) || [];
    for (const uid of uids) {
      // source 用 BODY.PEEK 读取，不会把邮件标成已读
      let msg, m;
      try {
        msg = await client.fetchOne(uid, { source: true, internalDate: true }, { uid: true });
        // share-email 的 SEARCH 偶尔返回已不存在的 UID（fetchOne 得到 false），不是丢信，直接跳过
        if (msg === false) continue;
        if (!msg || !msg.source) { skipped.push(uid); continue; }
        if (msg.internalDate && msg.internalDate < windowStart) continue;
        m = await simpleParser(msg.source);
      } catch (e) { skipped.push(uid); continue; }
      const when = msg.internalDate || null;
      const from = (m.from?.value?.[0]?.address || '').toLowerCase();
      const text = stripQuoted(m.text || '');
      out.push({ uid, date: (when || m.date)?.toISOString?.() || null, from, fromName: m.from?.value?.[0]?.name || '',
        subject: m.subject || '', excerpt: mask(text.slice(0, 1500)),
        refs: [...new Set(((m.subject || '') + ' ' + text).match(/wardrobeclear\d{3,6}|glomyx\d{3,6}|#\d{4,6}\b/gi) || [])].slice(0, 5),
        attachments: (m.attachments || []).length });
    }
  } finally {
    lock.release();
    await client.logout();
  }
  if (skipped.length) out.skipped = skipped.length;
  return out;
}

async function ordersByEmail(store, email) {
  const d = await storeQuery(store, `query($q:String!){ orders(first:10, query:$q, sortKey:CREATED_AT, reverse:true){ nodes { ${ORDER_FIELDS} } } }`, { q: `email:"${email}"` });
  return d.orders.nodes;
}
async function ordersByName(store, ref) {
  const name = ref.startsWith('#') ? ref : (/^glomyx/i.test(ref) ? `#${ref}` : ref);
  const d = await storeQuery(store, `query($q:String!){ orders(first:3, query:$q){ nodes { ${ORDER_FIELDS} } } }`, { q: `name:"${name}"` });
  return d.orders.nodes;
}

const creds = JSON.parse(fs.readFileSync(path.join(root, '.tools', 'secrets', 'mail-credentials.json'), 'utf8'));
const result = { generatedAt: now.toISOString(), windowStart: windowStart.toISOString(), windowEnd: now.toISOString(), stores: [], errors: [] };

for (const shop of SHOPS) {
  const S = { store: shop.store, label: shop.label, mailbox: shop.mailbox, sla: { processBizDays: shop.processBizDays, deliverBizDays: shop.deliverBizDays },
    mail: { total: 0, customerThreads: [], nonCustomer: { count: 0, system: 0, samples: [] } }, shipping: null };
  // 1) 邮件 × 订单
  try {
    const mails = await fetchMail(shop, creds);
    S.mail.total = mails.length;
    if (mails.skipped) result.errors.push(`${shop.label} 有 ${mails.skipped} 封邮件无法解析，已跳过`);
    const cache = new Map();
    for (const m of mails) {
      if (!m.from || shop.ownDomains.some((d) => m.from.endsWith('@' + d))) { S.mail.nonCustomer.count++; continue; }
      if (SYSTEM_SENDER.test(m.from)) { S.mail.nonCustomer.count++; S.mail.nonCustomer.system++; continue; }
      if (!cache.has(m.from)) cache.set(m.from, await ordersByEmail(shop.store, m.from));
      let orders = cache.get(m.from);
      let match = orders.length ? 'email' : null;
      if (!orders.length) {
        for (const r of m.refs) {
          const byName = await ordersByName(shop.store, r);
          if (byName.length) { orders = byName; match = 'order-number-email-mismatch'; break; }
        }
      }
      if (!orders.length) {
        S.mail.nonCustomer.count++;
        if (S.mail.nonCustomer.samples.length < 8) S.mail.nonCustomer.samples.push(m.subject.slice(0, 80));
        continue;
      }
      S.mail.customerThreads.push({ ...m, match, orders: orders.map((o) => slimOrder(o, shop)) });
    }
  } catch (e) { result.errors.push(`${shop.label} 邮件/匹配失败：${e.message}`); }
  // 2) 近 30 天订单发货状况
  try {
    const since = new Date(now - 30 * 864e5).toISOString().slice(0, 10);
    const d = await storeQuery(shop.store, `query($q:String!){ orders(first:250, query:$q, sortKey:CREATED_AT, reverse:true){ nodes { ${ORDER_FIELDS} } } }`, { q: `created_at:>=${since}` });
    const orders = d.orders.nodes.map((o) => slimOrder(o, shop));
    const by = (k) => orders.reduce((a, o) => ((a[o[k]] = (a[o[k]] || 0) + 1), a), {});
    S.shipping = {
      last30d: orders.length,
      newInWindow: orders.filter((o) => new Date(o.createdAt) >= windowStart).map((o) => o.name),
      byFulfillment: by('fulfillment'), byFinancial: by('financial'),
      shippedInWindow: orders.filter((o) => o.shipment && new Date(o.shipment.shippedAt) >= windowStart).map((o) => ({ name: o.name, carrier: o.shipment.carrier, tracking: o.shipment.tracking })),
      deliveredInWindow: orders.filter((o) => o.shipment?.deliveredAt && new Date(o.shipment.deliveredAt) >= windowStart).map((o) => o.name),
      flagged: orders.filter((o) => o.flags.length && !o.cancelled),
      // Shopify 无妥投回传（4PX 不回传），超过承诺送达时效的在途件只作抽查参考
      longTransit: orders.filter((o) => !o.cancelled && o.transitBizDays != null && o.transitBizDays > shop.deliverBizDays)
        .map((o) => ({ name: o.name, transitBizDays: o.transitBizDays, carrier: o.shipment.carrier, tracking: o.shipment.tracking })),
      deliveryDataNote: '店铺后台没有妥投回传数据（物流商未回传），是否送达需要查物流单号',
      orders,
    };
  } catch (e) { result.errors.push(`${shop.label} 订单查询失败：${e.message}`); }
  result.stores.push(S);
}

const outDir = path.join(root, '.tools', 'reports-raw');
fs.mkdirSync(outDir, { recursive: true });
const out = arg('--out', path.join(outDir, `${now.toISOString().replace(/[:.]/g, '-')}.json`));
fs.writeFileSync(out, JSON.stringify(result, null, 2));
for (const s of result.stores) {
  console.log(`${s.label}: 来信 ${s.mail.total}，其中下单客户 ${s.mail.customerThreads.length}，非客户 ${s.mail.nonCustomer.count}；近30天订单 ${s.shipping?.last30d ?? '?'}，需关注 ${s.shipping?.flagged.length ?? '?'}`);
}
if (result.errors.length) console.log('错误：\n' + result.errors.join('\n'));
console.log('OUT=' + out);
process.exit(result.errors.length ? 1 : 0);
