
const fs = require('fs');
const d = JSON.parse(fs.readFileSync('.tools/gm-mail-dump-2026-11-14.json', 'utf8'));
const maskMail = (a) => {
  if (!a || !a.includes('@')) return a || '';
  const [p, dom] = a.split('@');
  return p.slice(0, 4) + '***@' + dom;
};
const maskText = (s) => (s || '')
  .replace(/\b(?:\d[ -]?){13,19}\b/g, '[CARD]')
  .replace(/\+?\d[\d\s().-]{8,}\d/g, '[PHONE]');

const CLS = {
  1:  ['A_PHISH_IMPERSONATION', '显示名 shopifyTeam + Gmail 冒充官方；要求回 *Review* 换取"Partner Developer 联系方式"；与 uid10 同一模板'],
  2:  ['C_PROBE', '正文仅 "Morning"，无主题/无称呼/无订单号；回信后 0 跟进'],
  3:  ['B_COLD_PITCH', '明示 "500+ targeted visitors / 20–30 extra orders weekly"，索要 WhatsApp'],
  4:  ['A_PHISH_IMPERSONATION', '发件域名 shopify.web-reviewteam.com（非 shopify.com 的仿冒域）；"Reply HELP within 48 hours" 制造时限'],
  5:  ['A_PHISH_IMPERSONATION', 'Gmail 冒充 "Shopify Partner"；泛化恐吓"配置有问题"后要求回信'],
  6:  ['C_PROBE', '显示名 "Shopify Expert" 与买家身份矛盾；单句 "do you ship to US??" 无称呼/无订单号；同批探活时间窗'],
  7:  ['C_PROBE', '主题 "Is this mailbox active?" 正文空 —— 典型邮箱有效性探测；uid17 同地址自曝 Miraken Consulting'],
  8:  ['C_PROBE', '正文仅 "Ol (Hello)"；发件地址含 "digital"（代运营画像）；回信后 0 跟进'],
  9:  ['C_PROBE', '正文仅 "Glomyxsupport???"，无诉求；回信后 0 跟进'],
  10: ['A_PHISH_IMPERSONATION', '与 uid1 同一模板（含 Shopify 渥太华地址、正文插入零宽字符拆字以过过滤）；要求回 *Review*'],
  11: ['B_COLD_PITCH', '"48 小时内出 20–25 单"，索要 WhatsApp'],
  12: ['B_COLD_PITCH', '法罗语佣金提案（11-17 前 70+ 单，问佣金比例）；显示名 WISDOM DONAL 与地址 ibrahimprofessional 不一致'],
  13: ['C_PROBE', '单句 "Do u ship 2  FL?" 无称呼/无订单号；同一地址 uid16 后自曝是 Shopify 电商代运营在问销售增长 → 原信为引流开场'],
  14: ['C_PROBE', '地址含 "solution"（代理商画像）；花体字主题 + "Are you receiving order?" 与探活话术同构；回信后 0 跟进'],
  15: ['C_PROBE', '约鲁巴姓名（Olamilekan）配泰米尔语问候，语言/身份不匹配；回信后 0 跟进'],
  16: ['C_COLD_PITCH_SELF_EXPOSED', '回信自曝："Shopify eCommerce Specialist" 并直接问 "strategies to increase your store sales" → 引流，非买家'],
  17: ['C_COLD_PITCH_SELF_EXPOSED', '回信自曝："Shopify eCommerce Specialist from Miraken Consulting Firm"，明说 "not a prospective shopper"，推 BFCM 增长方案'],
  18: ['B_COLD_PITCH', '主题 "SHOPIFY"；"promotional strategy ... generate sales" 邀约'],
  19: ['B_COLD_PITCH', '自称 Lampard Agency / Shopify Growth Specialist；"December sales growth strategy"'],
  20: ['B_COLD_PITCH', '显示名 HAYBEE SALES；悬念式 "Are you aware of what’s coming?" 无任何订单/商品信息'],
  21: ['B_COLD_PITCH', '"30 additional orders ... 2% commission"，索要 WhatsApp'],
  22: ['B_COLD_PITCH', 'SEO 套餐推销（印度数字营销公司，"Top Page On Google"）'],
};

const inbox = d.INBOX.out.slice().sort((a,b)=>a.uid-b.uid).map(m => ({
  uid: m.uid, date: m.date, from_masked: maskMail(m.from), fromName: m.fromName,
  subject: m.subject || '(no subject)',
  flags: m.flags || [],
  class: (CLS[m.uid]||['UNKNOWN',''])[0],
  evidence: (CLS[m.uid]||['UNKNOWN',''])[1],
  text_masked: maskText(m.text).slice(0, 1500),
  messageId: m.messageId, inReplyTo: m.inReplyTo || '',
}));
const sent = d.Sent.out.slice().sort((a,b)=>a.uid-b.uid).map(m => ({
  uid: m.uid, date: m.date, to_masked: (m.to||[]).map(maskMail), subject: m.subject,
  messageId: m.messageId, inReplyTo: m.inReplyTo || '',
  note: m.uid === 8 ? 'Message-ID 为 probe<ts>@glomyx.com，与同批其它 7 封 <ts>.<rand>@glomyx.com 不同 → 疑由探活脚本发送；且落款缺 support@glomyx.com 行' : '',
  text_masked: maskText(m.text).slice(0, 1500),
}));
const counts = inbox.reduce((a,i)=>{a[i.class]=(a[i.class]||0)+1;return a;},{});
const out = {
  mailbox: 'support@glomyx.com',
  fetchedAt: new Date().toISOString(),
  mode: 'IMAP read-only (FETCH only; 未 STORE 已读 / 未删 / 未回复)',
  inbox_total: d.INBOX.total, sent_total: d.Sent.total,
  unread_in_inbox: inbox.filter(i=>!(i.flags||[]).includes('\\Seen')).map(i=>i.uid),
  classify_counts: counts,
  real_customers: 0,
  inbox, sent,
};
fs.mkdirSync('stores/tz10ag-fj/data/售后/inbox', { recursive: true });
fs.writeFileSync('stores/tz10ag-fj/data/售后/inbox/2026-11-14-full.json', JSON.stringify(out, null, 1));
fs.writeFileSync('stores/tz10ag-fj/data/售后/inbox/2026-11-14.json', JSON.stringify({
  mailbox: out.mailbox, fetchedAt: out.fetchedAt, inbox_total: out.inbox_total, sent_total: out.sent_total,
  unread_in_inbox: out.unread_in_inbox, classify_counts: counts, real_customers: 0,
  items: inbox.map(i=>({uid:i.uid,date:i.date,from:i.from_masked,name:i.fromName,subject:i.subject,class:i.class,unread:!(i.flags||[]).includes('\\Seen')})),
}, null, 1));
console.log('counts', JSON.stringify(counts));
console.log('written inbox/2026-11-14.json + -full.json');
