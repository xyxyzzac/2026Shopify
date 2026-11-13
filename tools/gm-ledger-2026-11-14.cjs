
const fs = require('fs');
const rc = JSON.parse(fs.readFileSync('.tools/gm-mail-recheck-2026-11-14T02.json','utf8'));
const prev = JSON.parse(fs.readFileSync('stores/tz10ag-fj/data/售后/inbox/2026-11-14-full.json','utf8'));
const mask = (a) => { if(!a||!a.includes('@')) return a||''; const [p,d]=a.split('@'); return p.slice(0,4)+'***@'+d; };
const bj = (iso) => { const d=new Date(iso); return new Date(d.getTime()+8*3600e3).toISOString().replace('T',' ').slice(0,16); };
const clsMap = {}; for (const i of prev.inbox) { if (i.class !== 'C_COLD_PITCH_SELF_EXPOSED') clsMap[i.from_masked] = i.class; }

const GIST = {
 1:'冒充 Shopify 合规通知，要求回 Review 领 "Partner Developer" 联系方式',
 2:'正文仅 Morning，无主题无诉求',
 3:'"500+ 访客 / 每周多 20-30 单"，索要 WhatsApp',
 4:'仿冒域通知，要求 48 小时内回 HELP',
 5:'冒充 Shopify Partner，说新店配置有问题、可介绍人',
 6:'显示名 Shopify Expert，单句问发不发美国',
 7:'主题 "Is this mailbox active?"，正文空（邮箱探活）',
 8:'"Ol (Hello)"，发件地址含 digital',
 9:'"Glomyxsupport???"，无诉求',
 10:'与 uid1 同模板 + 零宽字符拆字 + Shopify 渥太华地址',
 11:'"48 小时出 20-25 单"，索要 WhatsApp',
 12:'法罗语佣金提案（11-17 前 70+ 单，问佣金比例）',
 13:'单句 "Do u ship 2 FL?"',
 14:'花体主题，问 "Are you receiving order?"',
 15:'泰米尔语问候（但姓名是约鲁巴名）',
 16:'回信自曝 Shopify eCommerce Specialist，问是否考虑做销量增长',
 17:'回信自曝 Miraken Consulting、明说 not a prospective shopper，推 BFCM 方案',
 18:'promotional strategy 邀约，主题 SHOPIFY',
 19:'自称 Lampard Agency / Shopify Growth Specialist，推 12 月增长方案',
 20:'显示名 HAYBEE SALES，悬念句 "Are you aware of what is coming?"',
 21:'30 单换 2% 佣金，索要 WhatsApp',
 22:'SEO 套餐推销（印度数字营销公司）',
};
const JUDGE = { A_PHISH_IMPERSONATION:'钓鱼', B_COLD_PITCH:'引流推销', C_PROBE:'探活', C_COLD_PITCH_SELF_EXPOSED:'引流推销（自曝）' };
const JUDGE_BY_UID = {16:'引流推销（自曝）',17:'引流推销（自曝）'};

const sent = rc.dump.Sent.slice().sort((a,b)=>a.uid-b.uid);
const repliedBy = {};
for (const s of sent) for (const r of s.to) repliedBy[r] = s.uid;

const inbox = rc.dump.Inbox.slice().sort((a,b)=>a.uid-b.uid);
const lines = [];
lines.push('=== INBOX LEDGER ===');
lines.push('| uid | 到达(+08) | 发件人（脱敏） | 主题 | 一句话要素 | 判定 | 已回 | 当前状态 |');
lines.push('|---|---|---|---|---|---|---|---|');
for (const m of inbox) {
  const c = clsMap[mask(m.from)] || 'UNKNOWN';
  const j = JUDGE_BY_UID[m.uid] || JUDGE[c] || '未定';
  const sentUid = repliedBy[m.from];
  const unread = !(m.flags || []).includes('\\Seen');
  let state, repliedTxt;
  if (m.inReplyTo) {
    state = (unread ? '未读' : '已读') + '·未回（本身是对方跟进信）';
    repliedTxt = '否（对方跟进，被回的是 Sent uid' + (repliedBy[m.from] || '?') + '）';
  } else if (sentUid) {
    const follow = inbox.find(x => x.uid > m.uid && x.from === m.from);
    state = '已读·已回（Sent uid' + sentUid + '）' + (follow ? '；对方回信 uid' + follow.uid + '（' + bj(follow.date) + '）' : '；对方暂无回音');
    repliedTxt = '是 (Sent uid' + sentUid + ')';
  } else { state = unread ? '未读·未回' : '已读·未回'; repliedTxt = '否'; }
  const subj = (m.subject || '(无主题)').replace(/\|/g,'/');
  lines.push('| ' + [m.uid, bj(m.date), mask(m.from), subj, (GIST[m.uid]||'').replace(/\|/g,'/'), j, repliedTxt, state].join(' | ') + ' |');
}

lines.push('');
lines.push('=== SENT LEDGER ===');
const origByAddr = {};
for (const m of inbox) if (!m.inReplyTo) origByAddr[m.from] = m.uid;
const followByAddr = {};
for (const m of inbox) if (m.inReplyTo) { (followByAddr[m.from] = followByAddr[m.from] || []).push(m); }
lines.push('| Sent uid | 收件人（脱敏） | 发出(+08) | 主题 | 对映来信 | 是否回音 | 回音要点/判定 |');
lines.push('|---|---|---|---|---|---|---|');
for (const s of sent) {
  const addr = s.to[0];
  const fu = followByAddr[addr] || [];
  let reply = '无回音', note = '对方未再联系（已 26h+）';
  if (fu.length) {
    reply = '有回音：uid' + fu.map(x=>x.uid).join('/') + '（' + bj(fu[0].date) + '）';
    note = fu.some(x=>x.uid===16) ? '自曝 Shopify 电商代运营，反问销量增长 -> 引流' : '自曝 Miraken Consulting、not a prospective shopper -> 引流';
  }
  lines.push('| ' + [s.uid, mask(addr), bj(s.date), (s.subject||'').replace(/\|/g,'/'), 'uid' + (origByAddr[addr]||'?'), reply, note].join(' | ') + ' |');
}
lines.push('');
lines.push('counts: inbox=' + inbox.length + ' sent=' + sent.length + ' unread=' + inbox.filter(m=>!(m.flags||[]).includes('\\Seen')).length);
const txt = lines.join('\n');
fs.writeFileSync('.tools/gm-ledger-2026-11-14.md', txt);
console.log(txt);
