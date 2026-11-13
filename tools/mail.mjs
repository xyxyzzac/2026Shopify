// sharemail 收发工具。凭证只从环境变量读取：
// SHAREMAIL_USER, SHAREMAIL_PASS（客户端授权码）, 可选 SHAREMAIL_IMAP_HOST / SHAREMAIL_SMTP_HOST
// 用法：
//   node mail.mjs fetch [--days 3] [--limit 200]      拉取未读邮件 → data/售后/inbox/<日期>.json（不标记已读）
//   node mail.mjs send <draft.json>                   发送一封已批准的草稿 {to, subject, text, inReplyTo?}
//   node mail.mjs check                               测试连接
import { ImapFlow } from "imapflow";
import nodemailer from "nodemailer";
import { simpleParser } from "mailparser";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const user = process.env.SHAREMAIL_USER;
const pass = process.env.SHAREMAIL_PASS;
const imapHost = process.env.SHAREMAIL_IMAP_HOST || "imap.share-email.com";
const smtpHost = process.env.SHAREMAIL_SMTP_HOST || "smtp.share-email.com";
if (!user || !pass) {
  console.error("缺少 SHAREMAIL_USER / SHAREMAIL_PASS 环境变量");
  process.exit(2);
}

const arg = (name, def) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : def;
};

const mask = (s = "") =>
  s
    .replace(/\b(?:\d[ -]?){13,19}\b/g, "[CARD]")
    .replace(/\+?\d[\d\s().-]{8,}\d/g, "[PHONE]");

function imap() {
  return new ImapFlow({ host: imapHost, port: 993, secure: true, auth: { user, pass }, logger: false });
}

async function fetchMail() {
  const days = Number(arg("--days", 3));
  const limit = Number(arg("--limit", 200));
  const client = imap();
  await client.connect();
  const lock = await client.getMailboxLock("INBOX");
  const out = [];
  try {
    const since = new Date(Date.now() - days * 864e5);
    const uids = (await client.search({ seen: false, since }, { uid: true })) || [];
    for (const uid of uids.slice(-limit)) {
      const msg = await client.fetchOne(uid, { source: true }, { uid: true });
      const m = await simpleParser(msg.source);
      out.push({
        uid,
        messageId: m.messageId,
        date: m.date,
        from: m.from?.value?.[0]?.address,
        fromName: m.from?.value?.[0]?.name,
        subject: m.subject,
        orderNumbers: [...new Set(((m.subject || "") + " " + (m.text || "")).match(/#?\b\d{4,6}\b/g) || [])].slice(0, 5),
        attachments: (m.attachments || []).map((a) => a.filename),
        text: mask((m.text || "").slice(0, 4000)),
      });
    }
  } finally {
    lock.release();
    await client.logout();
  }
  const dir = path.join(root, "data", "售后", "inbox");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${new Date().toISOString().slice(0, 10)}.json`);
  fs.writeFileSync(file, JSON.stringify(out, null, 2));
  console.log(JSON.stringify({ count: out.length, file }));
}

async function send(draftPath) {
  const d = JSON.parse(fs.readFileSync(draftPath, "utf8"));
  if (!d.to || !d.subject || !d.text) throw new Error("草稿需要 to / subject / text");
  const t = nodemailer.createTransport({ host: smtpHost, port: 465, secure: true, auth: { user, pass } });
  const info = await t.sendMail({
    from: user,
    to: d.to,
    subject: d.subject,
    text: d.text,
    inReplyTo: d.inReplyTo,
    references: d.inReplyTo,
  });
  const log = path.join(root, "data", "售后", "sent.log");
  fs.appendFileSync(log, JSON.stringify({ at: new Date().toISOString(), to: d.to, subject: d.subject, id: info.messageId }) + "\n");
  console.log(JSON.stringify({ sent: true, id: info.messageId }));
}

async function check() {
  const result = { imap: "unknown", smtp: "unknown" };
  try {
    const client = imap();
    await client.connect();
    const s = await client.status("INBOX", { messages: true, unseen: true });
    await client.logout();
    result.imap = "ok";
    Object.assign(result, s);
  } catch (e) {
    result.imap = "FAIL: " + e.message;
  }
  try {
    const t = nodemailer.createTransport({ host: smtpHost, port: 465, secure: true, auth: { user, pass } });
    await t.verify();
    result.smtp = "ok";
  } catch (e) {
    result.smtp = "FAIL: " + e.message;
  }
  console.log(JSON.stringify(result, null, 2));
  if (result.imap !== "ok") process.exitCode = 3;
}

const cmd = process.argv[2];
try {
  if (cmd === "fetch") await fetchMail();
  else if (cmd === "send") await send(process.argv[3]);
  else if (cmd === "check") await check();
  else console.log("用法: node mail.mjs fetch|send <draft.json>|check");
} catch (e) {
  console.error("ERROR:", e.message);
  process.exit(1);
}
