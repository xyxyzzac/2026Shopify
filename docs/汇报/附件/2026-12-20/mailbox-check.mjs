// 只读邮箱体检（CEO 2026-12-20）：两店邮箱能否连上、收件箱/已发送箱最近一封时间、
// 指定日期以来的退信（DSN）明细，以及每封发出的信（网页端已发送箱 + 本地 sent/ 脚本落档）是否被退回。
// 只读：所有文件夹都用 readOnly（IMAP EXAMINE）打开，不改任何已读/标记；不发信。
// 隐私：客户邮箱一律打码成「首字母***@域名」，只用订单号指代客户。
// 用法：node docs/汇报/附件/2026-12-20/mailbox-check.mjs [起始UTC时间，默认 2026-12-13T16:00:00Z] [collect.json 用来把收件人对到订单]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..', '..');
const require = createRequire(path.join(root, 'tools', 'package.json'));
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const { loadLocalSent } = await import(new URL('file:///' + path.join(root, 'tools', 'risk', 'radar.mjs').replace(/\\/g, '/')).href);

const SINCE = new Date(process.argv[2] || '2026-12-13T16:00:00Z'); // = 北京 12-14 00:00
const collectPath = process.argv[3];
const creds = JSON.parse(fs.readFileSync(path.join(root, '.tools', 'secrets', 'mail-credentials.json'), 'utf8'));
const BOXES = [
  { store: 'wardrobeclear', label: 'WardrobeClear', user: 'support@wardrobeclear.com', own: /wardrobeclear\.com$/i },
  { store: 'tz10ag-fj', label: 'Glomyx', user: 'support@glomyx.com', own: /glomyx\.com$/i },
];

const bj = (d) => (d ? new Date(new Date(d).getTime() + 8 * 3600e3).toISOString().slice(5, 16).replace('T', ' ') : '-');
const mask = (a) => { const [l, d] = String(a).toLowerCase().split('@'); return d ? `${(l || '?')[0]}***@${d}` : '?'; };
const maskAll = (s) => String(s).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, (m) => mask(m));
const DSN_FROM = /mailer-daemon|postmaster|mail delivery/i;
const DSN_SUBJ = /undeliver|delivery status|returned mail|failure notice|delivery fail|could not be delivered|not delivered|退信|未能送达|无法送达|投递失败/i;
const REASON_KW = /spamhaus|\bSBL\b|\bXBL\b|\bPBL\b|FCrDNS|reverse dns|\bPTR\b|blocklist|blacklist|block list|blocked|reputation|spam|policy|user unknown|no such user|does not exist|mailbox (?:is )?(?:full|unavailable)|rejected/i;

// 收件人 → 订单号（用 collect 的 14 天客户来信：发件人 = 我们回信的收件人）
const addrToOrders = new Map();
if (collectPath && fs.existsSync(collectPath)) {
  const r = JSON.parse(fs.readFileSync(collectPath, 'utf8'));
  for (const s of r.shops || r.stores || []) {
    for (const t of s.mail?.radarThreads || []) {
      const k = String(t.from || '').toLowerCase();
      const names = (t.orders || []).map((o) => o.name);
      if (k) addrToOrders.set(k, [...new Set([...(addrToOrders.get(k) || []), ...names])]);
    }
  }
}
const ordersOf = (a) => (addrToOrders.get(String(a).toLowerCase()) || []).join('/') || '（未匹配订单）';

const lines = [];
const out = (...x) => { const s = x.join(' '); lines.push(s); console.log(s); };
out(`# 邮箱只读体检 · 运行于 北京 ${bj(new Date())} · 统计起点 北京 ${bj(SINCE)}`);

for (const B of BOXES) {
  out(`\n## ${B.label}（${mask(B.user)}）`);
  const c = new ImapFlow({ host: creds.host, port: creds.port, secure: true, auth: { user: B.user, pass: creds.accounts[B.user] },
    logger: false, tls: { rejectUnauthorized: false }, connectionTimeout: 30000, greetingTimeout: 20000, socketTimeout: 120000 });
  try {
    await c.connect();
    out('- 登录：成功');

    // ---- 收件箱 ----
    let lock = await c.getMailboxLock('INBOX', { readOnly: true });
    const inboxTotal = c.mailbox.exists;
    let latestIn = null;
    if (inboxTotal) for await (const m of c.fetch(`${inboxTotal}:*`, { envelope: true })) latestIn = m.envelope;
    const inUids = (await c.search({ since: SINCE }, { uid: true })) || [];
    const dsn = [];
    if (inUids.length) {
      const cand = [];
      for await (const m of c.fetch(inUids, { envelope: true, uid: true }, { uid: true })) {
        const from = m.envelope.from?.[0]?.address || '';
        const subj = m.envelope.subject || '';
        if (DSN_FROM.test(from) || DSN_FROM.test(m.envelope.from?.[0]?.name || '') || DSN_SUBJ.test(subj)) cand.push(m.uid);
      }
      for (const uid of cand) {
        const m = await c.fetchOne(String(uid), { source: true, envelope: true }, { uid: true });
        const raw = m.source.toString('utf8');
        const p = await simpleParser(m.source);
        let rcpts = [...raw.matchAll(/(?:Final|Original)-Recipient:\s*rfc822;\s*<?([^\s>;]+@[^\s>;]+)>?/gi)].map((x) => x[1].toLowerCase());
        if (!rcpts.length) rcpts = [...new Set(((p.text || '').match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || []).map((a) => a.toLowerCase()))]
          .filter((a) => !B.own.test(a.split('@')[1]) && !/mailer-daemon|postmaster|share-email|sharemail/i.test(a));
        rcpts = [...new Set(rcpts)];
        const status = (raw.match(/Status:\s*(\d\.\d+\.\d+)/i) || [])[1] || (raw.match(/\b(5\d\d|4\d\d)[ -](\d\.\d+\.\d+)/) || [])[2] || '';
        const diag = ((raw.match(/Diagnostic-Code:\s*[^;\r\n]*;\s*([^\r\n]+(?:\r?\n[ \t]+[^\r\n]+)*)/i) || [])[1] || '').replace(/\s+/g, ' ');
        const textReason = ((p.text || '').replace(/\s+/g, ' ').match(new RegExp(`.{0,80}(?:${REASON_KW.source}).{0,80}`, 'i')) || [])[0] || '';
        const reason = maskAll(diag || textReason || (p.text || '').replace(/\s+/g, ' ').slice(0, 160)).slice(0, 170);
        const kw = ((diag + ' ' + textReason).match(REASON_KW) || [])[0] || '';
        dsn.push({ date: m.envelope.date, rcpts, status, kw, reason });
      }
    }
    lock.release();
    out(`- 收件箱：共 ${inboxTotal} 封；最新一封 北京 ${bj(latestIn?.date)}（发件域 @${(latestIn?.from?.[0]?.address || '').split('@')[1] || '-'}）；统计起点以来 ${inUids.length} 封，其中退信 ${dsn.length} 封`);

    // ---- 已发送箱（网页端发的信才会进这里；脚本直发的不进）----
    const list = await c.list();
    const sentBox = list.find((b) => b.specialUse === '\\Sent') || list.find((b) => /^(sent|sent messages|sent items|已发送)$/i.test(b.name));
    const sent = [];
    if (sentBox) {
      lock = await c.getMailboxLock(sentBox.path, { readOnly: true });
      const sentTotal = c.mailbox.exists;
      const sUids = (await c.search({ since: new Date(SINCE.getTime() - 86400e3) }, { uid: true })) || [];
      if (sUids.length) for await (const m of c.fetch(sUids, { envelope: true, uid: true }, { uid: true })) {
        if (new Date(m.envelope.date) < SINCE) continue;
        sent.push({ date: m.envelope.date, to: (m.envelope.to || []).map((x) => String(x.address || '').toLowerCase()), src: '网页端' });
      }
      lock.release();
      const sd = sent.map((x) => x.date).sort((a, b) => new Date(a) - new Date(b));
      out(`- 已发送箱「${sentBox.name}」：共 ${sentTotal} 封；统计起点以来 ${sent.length} 封（北京 ${bj(sd[0])} → ${bj(sd.at(-1))}）`);
    } else out('- 已发送箱：找不到');
    await c.logout();

    // ---- 本地 sent/ 落档（send-drafts.cjs 脚本直发的信）----
    const local = loadLocalSent(root, B.store).filter((x) => new Date(x.date) >= SINCE).map((x) => ({ date: x.date, to: x.to, src: '脚本' }));
    out(`- 本地 sent/ 落档（脚本直发）：统计起点以来 ${local.length} 封`);

    // ---- 每封发出的信是否被退 ----
    const all = [...sent, ...local].sort((a, b) => new Date(a.date) - new Date(b.date));
    let bounced = 0;
    if (all.length) {
      out('\n| 发出时间（北京） | 渠道 | 收件人（打码） | 对应订单 | 结果 |');
      out('|---|---|---|---|---|');
      for (const s of all) {
        for (const to of s.to) {
          const hit = dsn.find((d) => d.rcpts.includes(to) && new Date(d.date) >= new Date(new Date(s.date).getTime() - 60e3) && new Date(d.date) - new Date(s.date) < 3 * 86400e3);
          if (hit) bounced++;
          out(`| ${bj(s.date)} | ${s.src} | ${mask(to)} | ${ordersOf(to)} | ${hit ? `**退信** ${hit.status} ${hit.kw}` : '未见退信'} |`);
        }
      }
      out(`\n合计：发出 ${all.reduce((n, s) => n + s.to.length, 0)} 个收件人次，其中被退 ${bounced}`);
    }
    if (dsn.length) {
      out('\n退信明细：');
      for (const d of dsn) out(`- 北京 ${bj(d.date)} → ${d.rcpts.map(mask).join(', ') || '（未解析出收件人）'}（${d.rcpts.map(ordersOf).join(' / ') || '-'}）｜${d.status} ${d.kw}｜${d.reason}`);
    }
  } catch (e) {
    out(`- 失败：${e.message}`);
    try { await c.logout(); } catch { /* ignore */ }
  }
}

fs.writeFileSync(path.join(here, 'mailbox-check.out.txt'), lines.join('\n') + '\n');
