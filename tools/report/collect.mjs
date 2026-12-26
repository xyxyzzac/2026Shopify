// 每日汇报数据收集（只读）：两店邮箱来信 × Shopify 订单匹配 + 近 30 天发货状况。
// 用法：node tools/report/collect.mjs [--hours 24] [--out <file>]
//   不传 --hours 时，时间窗从上次成功汇报（.tools/report-state.json）开始，首次默认 24 小时。
// 输出含客户邮箱与邮件摘录，只写到 .tools/reports-raw/（已在 .gitignore 中），不入库。
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { storeQuery } from '../store-query.mjs';
import { STORE_PROMISES, TRANSIT_TABLE, transitPromise, deliveryBand, bizDaysBetween } from '../lib/promises.mjs';
import { matchOrders, buildRadar, tagMail, loadLocalSent } from '../risk/radar.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const require = createRequire(path.join(root, 'tools', 'package.json'));
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');

// 时效承诺统一从 tools/lib/promises.mjs 取（= 两店线上政策页原文），两店口径不可混用。
// 2026-12-20 起：运输时效按收货国家分档（不再用单一 17 / 13 天），Glomyx 处理时效按线上政策页 2 个工作日。
const SHOPS = [
  { store: 'wardrobeclear', label: 'WardrobeClear', mailbox: 'support@wardrobeclear.com', ownDomains: ['wardrobeclear.com'] },
  { store: 'tz10ag-fj', label: 'Glomyx', mailbox: 'support@glomyx.com', ownDomains: ['glomyx.com'] },
].map((s) => ({ ...s, ...STORE_PROMISES[s.store] }));
const ORDER_DAYS = 55; // 订单回看天数：覆盖「其余地区 30 个工作日」在途件；「近 30 天」统计仍按 30 天算
const SYSTEM_SENDER = /(no-?reply|mailer-daemon|postmaster|notifications?@|@shopify\.com|@tiktok|@facebookmail|@google\.com)/i;

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const statePath = path.join(root, '.tools', 'report-state.json');
const state = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : {};
const now = new Date();
const hours = arg('--hours');
const only = arg('--store');
if (process.argv.includes('--store') && (!SHOPS.some(s=>s.store===only) || !arg('--out'))) throw Error('单店只读采集需指定有效 --store 及独立 --out 文件');
// 时间窗起点 = min(上次成功汇报时间, 上一个汇报班次 10:00/22:00 北京时间)。
// 这样中途手动跑一次（会推进 lastSuccessAt）也不会把下一期定时汇报的时间窗吃掉（12-18 22:00 那期只覆盖 17 分钟就是这个原因）。
function prevSlotBoundary(t) {
  const cst = new Date(t.getTime() + 8 * 3600e3 - 30 * 60e3); // 北京时间墙钟（留 30 分钟容差）
  const day = Date.UTC(cst.getUTCFullYear(), cst.getUTCMonth(), cst.getUTCDate());
  const cands = [0, 1].flatMap((back) => [10, 22].map((h) => day - back * 864e5 + h * 3600e3)).filter((c) => c <= cst.getTime());
  return new Date(Math.max(...cands) - 8 * 3600e3);
}
const lastOk = state.lastSuccessAt ? new Date(state.lastSuccessAt).getTime() : now - 24 * 3600e3;
// 拒付雷达回看 14 天客户来信：没回复 / 没解决的线程每期都要继续出现，直到处理掉
const RADAR_DAYS = 14;
const windowStart = hours ? new Date(now - Number(hours) * 3600e3) : new Date(Math.min(lastOk, prevSlotBoundary(now).getTime()));
const mailStart = new Date(Math.min(windowStart.getTime(), now - RADAR_DAYS * 864e5));

const mask = (s = '') => s
  .replace(/\b(?:\d[ -]?){13,19}\b/g, '[CARD]')
  .replace(/\+?\d[\d\s().-]{8,}\d/g, '[PHONE]');
const stripQuoted = (t = '') => {
  const cut = t.search(/^(On .{5,120} wrote:|-{2,}\s*Original Message|From: .+)$/im);
  return (cut > 0 ? t.slice(0, cut) : t).split(/\r?\n/).filter((l) => !/^\s*>/.test(l)).join('\n').trim();
};
const initials = (a) => (a ? `${(a.firstName || '?')[0]}.${(a.lastName || '?')[0]}.`.toUpperCase() : '?');

const ORDER_FIELDS = `name createdAt email cancelledAt displayFinancialStatus displayFulfillmentStatus
  risk { recommendation }
  totalPriceSet { shopMoney { amount currencyCode } }
  shippingAddress { firstName lastName countryCodeV2 }
  billingAddress { firstName lastName }
  lineItems(first: 5) { nodes { title quantity } }
  fulfillments(first: 5) { status displayStatus createdAt inTransitAt deliveredAt estimatedDeliveryAt
    trackingInfo(first: 2) { number company url } }`;

function slimOrder(o, shop) {
  const f = (o.fulfillments || []).filter(f => !['CANCELLED','CANCELED','ERROR','FAILURE'].includes(f.status)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  const t = f?.trackingInfo?.[0];
  const created = new Date(o.createdAt);
  const shippedAt = f ? new Date(f.createdAt) : null;
  const ageBiz = bizDaysBetween(created, now);
  const promise = transitPromise(o.shippingAddress?.countryCodeV2);
  const risk = o.risk?.recommendation || null;
  const flags = [];
  if (o.cancelledAt) flags.push('已取消');
  const unshipped = !o.cancelledAt && !f && !['REFUNDED', 'VOIDED'].includes(o.displayFinancialStatus);
  if (unshipped && ageBiz > shop.processBizDays) flags.push(`超对客处理时效未发货（已 ${ageBiz} 个工作日，政策页承诺 ${shop.processBizDays}）`);
  else if (unshipped && ageBiz >= shop.shipSlaBizDays) flags.push(`已到内部发货期限（已 ${ageBiz} 个工作日，内部要求 ${shop.shipSlaBizDays}）`);
  if (unshipped && ['CANCEL', 'INVESTIGATE'].includes(risk)) flags.push(`Shopify 风控建议 ${risk}，发货前核实`);
  const transitBiz = f && !f.deliveredAt && shippedAt ? bizDaysBetween(shippedAt, now) : null;
  if (f && !t?.number) flags.push('已发货但无物流单号');
  return {
    name: o.name, createdAt: o.createdAt, initials: initials(o.shippingAddress || o.billingAddress),
    country: o.shippingAddress?.countryCodeV2 || null, riskRecommendation: risk,
    promise: { group: promise.group, min: promise.min, max: promise.max },
    deliveryBand: deliveryBand(transitBiz, promise.max),
    total: `${o.totalPriceSet?.shopMoney?.amount} ${o.totalPriceSet?.shopMoney?.currencyCode}`,
    financial: o.displayFinancialStatus, fulfillment: o.displayFulfillmentStatus, cancelled: !!o.cancelledAt,
    items: (o.lineItems?.nodes || []).map((l) => `${l.title} ×${l.quantity}`),
    shipment: f ? { status: f.displayStatus, shippedAt: f.createdAt, inTransitAt: f.inTransitAt, deliveredAt: f.deliveredAt,
      eta: f.estimatedDeliveryAt, carrier: t?.company || null, tracking: t?.number || null, url: t?.url || null } : null,
    ageBizDays: ageBiz, transitBizDays: transitBiz, flags,
  };
}

async function fetchMail(shop, creds, fromDate) {
  const client = new ImapFlow({ host: creds.host, port: creds.port, secure: true,
    auth: { user: shop.mailbox, pass: creds.accounts[shop.mailbox] }, logger: false, tls: { rejectUnauthorized: false },
    connectionTimeout: 30000, greetingTimeout: 20000, socketTimeout: 120000 });
  await client.connect();
  const lock = await client.getMailboxLock('INBOX', { readOnly: true });
  const out = [];
  const skipped = [];
  try {
    const uids = (await client.search({ since: new Date(fromDate.getTime() - 864e5) }, { uid: true })) || [];
    if (only) {
      const unseen = await client.search({seen:false},{uid:true});
      out.inbox={exists:client.mailbox.exists,unseen:Array.isArray(unseen)?unseen.length:null};
    }
    for (const uid of uids) {
      // source 用 BODY.PEEK 读取，不会把邮件标成已读
      let msg, m;
      try {
        msg = await client.fetchOne(uid, { source: true, internalDate: true, flags: true }, { uid: true });
        // share-email 的 SEARCH 偶尔返回已不存在的 UID（fetchOne 得到 false），不是丢信，直接跳过
        if (msg === false) continue;
        if (!msg || !msg.source) { skipped.push(uid); continue; }
        if (msg.internalDate && msg.internalDate < fromDate) continue;
        m = await simpleParser(msg.source);
      } catch (e) { skipped.push(uid); continue; }
      const when = msg.internalDate || null;
      const from = (m.from?.value?.[0]?.address || '').toLowerCase();
      const text = stripQuoted(m.text || '');
      out.push({ uid, ...(only?{unseen:!msg.flags?.has('\\Seen')}:{}), date: (when || m.date)?.toISOString?.() || null, from, fromName: m.from?.value?.[0]?.name || '',
        subject: m.subject || '', excerpt: mask(text.slice(0, 1500)), riskTags: tagMail(`${m.subject || ''}\n${text}`),
        messageId: m.messageId || null,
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

// 已发送箱只读索引（收件人 + 时间），给拒付雷达判断「客户来信后我们回没回」。
// 规则（当前口径 §七）：判「发过没有」必须双查 IMAP 已发送箱 + 本地 sent/ 落档；脚本直发的信不进已发送箱。
async function fetchSentIndex(shop, creds) {
  const client = new ImapFlow({ host: creds.host, port: creds.port, secure: true,
    auth: { user: shop.mailbox, pass: creds.accounts[shop.mailbox] }, logger: false, tls: { rejectUnauthorized: false },
    connectionTimeout: 30000, greetingTimeout: 20000, socketTimeout: 120000 });
  await client.connect();
  const out = [];
  try {
    const boxes = await client.list();
    const box = boxes.find((b) => b.specialUse === '\\Sent') || boxes.find((b) => /^(sent|sent messages|sent items|已发送)$/i.test(b.name));
    if (!box) throw new Error('找不到已发送箱');
    const lock = await client.getMailboxLock(box.path, { readOnly: true });
    try {
      const uids = (await client.search({ since: new Date(mailStart.getTime() - 864e5) }, { uid: true })) || [];
      if (uids.length) {
        for await (const msg of client.fetch(uids, { envelope: true, internalDate: true }, { uid: true })) {
          out.push({ to: (msg.envelope?.to || []).map((a) => String(a.address || '').toLowerCase()),
            date: (msg.internalDate || msg.envelope?.date)?.toISOString?.() || null, src: 'imap' });
        }
      }
    } finally { lock.release(); }
  } finally { await client.logout(); }
  return out;
}

// 分页拉订单（只读）
async function ordersSince(store, sinceDate) {
  const all = [];
  let after = null;
  do {
    const d = await storeQuery(store, `query($q:String!,$after:String){ orders(first:250, after:$after, query:$q, sortKey:CREATED_AT, reverse:true){ nodes { ${ORDER_FIELDS} } pageInfo { hasNextPage endCursor } } }`,
      { q: `created_at:>=${sinceDate}`, after });
    all.push(...d.orders.nodes);
    const page = d.orders.pageInfo;
    if (page.hasNextPage && (!page.endCursor || page.endCursor === after)) throw Error('订单分页游标异常');
    after = page.hasNextPage ? page.endCursor : null;
  } while (after);
  return all;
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
// 总看门狗：任何一步卡住（网络未就绪、IMAP 无响应）都在 8 分钟内退出，让 run-report.ps1 记下 FAIL，而不是无声挂到计划任务被杀。
setTimeout(() => { console.log('错误：collect 运行超过 8 分钟，强制退出'); process.exit(3); }, 8 * 60e3).unref();

const result = { generatedAt: now.toISOString(), windowStart: windowStart.toISOString(), windowEnd: now.toISOString(), stores: [], errors: [] };

for (const shop of SHOPS.filter(s=>!only || s.store===only)) {
  const S = { store: shop.store, label: shop.label, mailbox: shop.mailbox,
    sla: { processBizDays: shop.processBizDays, shipSlaBizDays: shop.shipSlaBizDays, transitTable: TRANSIT_TABLE,
      source: 'tools/lib/promises.mjs（两店线上政策页原文，2026-12-18 只读核实）' },
    mail: { total: 0, customerThreads: [], radarThreads: [], nonCustomer: { count: 0, system: 0, samples: [] }, sentIndex: [] }, shipping: null, radar: null };
  // 1) 邮件 × 订单
  try {
    const mails = await fetchMail(shop, creds, mailStart);
    const inWin = (m) => !m.date || new Date(m.date) >= windowStart;
    S.mail.total = mails.filter(inWin).length;
    if (only) S.mail.inbox={...mails.inbox,window:mails.filter(inWin).map(m=>({uid:m.uid,date:m.date,unseen:m.unseen,tags:m.riskTags}))};
    if (mails.skipped) result.errors.push(`${shop.label} 有 ${mails.skipped} 封邮件无法解析，已跳过`);
    const cache = new Map(), refsCache = new Map();
    for (const m of mails) {
      if (!m.from || shop.ownDomains.some((d) => m.from.endsWith('@' + d))) { if (inWin(m)) S.mail.nonCustomer.count++; continue; }
      if (SYSTEM_SENDER.test(m.from)) { if (inWin(m)) { S.mail.nonCustomer.count++; S.mail.nonCustomer.system++; } continue; }
      if (!cache.has(m.from)) cache.set(m.from, await ordersByEmail(shop.store, m.from));
      let orders = cache.get(m.from);
      let match = orders.length ? 'email' : null;
      if (!orders.length) {
        for (const r of m.refs) {
          if (!refsCache.has(r)) refsCache.set(r, await ordersByName(shop.store, r));
          const byName = refsCache.get(r);
          if (byName.length) { orders = byName; match = 'order-number-email-mismatch'; break; }
        }
      }
      if (!orders.length) {
        if (m.riskTags.some(tag=>['dispute','notReceived','refund','quality'].includes(tag))) {
          S.mail.radarThreads.push({ ...m, match: 'manual-review', orders: [] });
        }
        if (inWin(m)) {
          S.mail.nonCustomer.count++;
          if (S.mail.nonCustomer.samples.length < 8) S.mail.nonCustomer.samples.push(m.subject.slice(0, 80));
        }
        continue;
      }
      // radarThreads = 近 14 天全部客户来信（给拒付雷达）；customerThreads = 只含本时段（给汇报第二部分）
      const th = { ...m, inWindow: inWin(m), match, orders: orders.map((o) => slimOrder(o, shop)) };
      const matched = matchOrders(th);
      if (matched.length) th.orders = matched;
      else th.match = 'manual-review';
      S.mail.radarThreads.push(th);
      if (th.inWindow) S.mail.customerThreads.push(th);
    }
  } catch (e) { result.errors.push(`${shop.label} 邮件/匹配失败：${e.message}`); }
  // 1b) 已发送箱索引（失败不影响其它部分，雷达退回只看本地落档）
  try { S.mail.sentIndex = await fetchSentIndex(shop, creds); }
  catch (e) { result.errors.push(`${shop.label} 已发送箱读取失败：${e.message}（拒付雷达的「已回复」只按本地 sent/ 落档判断）`); }
  // 2) 近 55 天订单发货状况（「近 30 天」统计仍按 30 天）
  try {
    const since = new Date(now - ORDER_DAYS * 864e5).toISOString().slice(0, 10);
    const since30 = new Date(now - 30 * 864e5);
    const orders = (await ordersSince(shop.store, since)).map((o) => slimOrder(o, shop));
    const last30 = orders.filter((o) => new Date(o.createdAt) >= since30);
    const by = (k) => last30.reduce((a, o) => ((a[o[k]] = (a[o[k]] || 0) + 1), a), {});
    const transitRow = (o) => ({ name: o.name, transitBizDays: o.transitBizDays, promiseGroup: o.promise.group, promiseMax: o.promise.max,
      carrier: o.shipment.carrier, tracking: o.shipment.tracking });
    S.shipping = {
      last30d: last30.length, orderDays: ORDER_DAYS,
      newInWindow: orders.filter((o) => new Date(o.createdAt) >= windowStart).map((o) => o.name),
      byFulfillment: by('fulfillment'), byFinancial: by('financial'),
      shippedInWindow: orders.filter((o) => o.shipment && new Date(o.shipment.shippedAt) >= windowStart).map((o) => ({ name: o.name, carrier: o.shipment.carrier, tracking: o.shipment.tracking })),
      deliveredInWindow: orders.filter((o) => o.shipment?.deliveredAt && new Date(o.shipment.deliveredAt) >= windowStart).map((o) => o.name),
      flagged: orders.filter((o) => o.flags.length && !o.cancelled),
      // Shopify 无妥投回传（4PX 不回传）：按收货国家对应的政策页上限判断
      longTransit: orders.filter((o) => !o.cancelled && o.deliveryBand === 'overdue').map(transitRow),
      dueSoon: orders.filter((o) => !o.cancelled && o.deliveryBand === 'due').map(transitRow),
      deliveryDataNote: '店铺后台没有妥投回传数据（物流商未回传），是否送达需要查物流单号',
      orders,
    };
  } catch (e) { result.errors.push(`${shop.label} 订单查询失败：${e.message}`); }
  // 3) 拒付雷达（来信 × 时效 × 已回复 × 风控）
  try { S.radar = buildRadar(S, now, [...S.mail.sentIndex, ...loadLocalSent(root, shop.store)]); }
  catch (e) { result.errors.push(`${shop.label} 拒付雷达计算失败：${e.message}`); }
  result.stores.push(S);
}

const outDir = path.join(root, '.tools', 'reports-raw');
fs.mkdirSync(outDir, { recursive: true });
const out = arg('--out', path.join(outDir, `${now.toISOString().replace(/[:.]/g, '-')}.json`));
fs.writeFileSync(out, JSON.stringify(result, null, 2));
for (const s of result.stores) {
  console.log(`${s.label}: 来信 ${s.mail.total}，其中下单客户 ${s.mail.customerThreads.length}，非客户 ${s.mail.nonCustomer.count}；近30天订单 ${s.shipping?.last30d ?? '?'}，需关注 ${s.shipping?.flagged.length ?? '?'}；拒付雷达 C ${s.radar?.counts.C ?? '?'} / B ${s.radar?.counts.B ?? '?'} / A ${s.radar?.counts.A ?? '?'}`);
}
if (result.errors.length) console.log('错误：\n' + result.errors.join('\n'));
// 标准采集完成后仅在本机刷新指标副本，独立于后续 AI 是否成功。
if (!process.argv.includes('--out') && !hours) {
  try { await (await import('./brief.mjs')).saveLocalPanel(result); }
  catch { console.log('WARN 本地经营面板未刷新，请核对 latest.md 时间'); }
}
console.log('OUT=' + out);
process.exit(result.errors.length ? 1 : 0);
