const fs = require('fs');
const D = 'D:/tiktok-dtc/data/店铺/fix/';
const read = f => fs.readFileSync(D + f, 'utf8').replace(/^\uFEFF/, '');
const write = (f, s) => fs.writeFileSync(D + f, s, 'utf8');

const pages = JSON.parse(read('pages2.out.json')).data.pages.nodes;
const byHandle = h => pages.find(p => p.handle === h);

// ---------- 1. Return Policy ----------
let rp = byHandle('return-policy').body;
const oldRefund = 'If approved, your refund will be processed, and the credit will be issued to your original payment method within 10 business days.';
const newRefund = 'If approved, your refund will be processed and the credit will be issued to your original payment method within 3-5 business days. Your bank may take a few additional days to post the credit to your statement.';
if (!rp.includes(oldRefund)) throw new Error('Return Policy: 退款时效句子没匹配上');
rp = rp.replace(oldRefund, newRefund);

const oldProcEnd = 'Once we receive your return and inspect the item, we\'ll notify you by email.';
const newProcEnd = 'To start a return, email support@wardrobeclear.com with your order number. We will send you the return address and confirm who covers the return postage before you ship anything back. Once we receive your return and inspect the item, we\'ll notify you by email.';
if (!rp.includes(oldProcEnd)) throw new Error('Return Policy: 流程句子没匹配上');
rp = rp.replace(oldProcEnd, newProcEnd);
write('return_policy.new.html', rp);

// ---------- 2. FAQ（退货段对齐政策页） ----------
let faq = read('faq.body.html');
const oldFaqRet = 'we will confirm the return address with you and agree who covers the return postage, based on the reason for the return and the condition of the item. Return eligibility is set out in our <a href="/pages/return-policy">Return Policy</a>.';
const newFaqRet = 'we will send you the return address and confirm who covers the return postage before you ship anything back. Return eligibility and the refund timeline are set out in our <a href="/pages/return-policy">Return Policy</a>. Approved refunds are issued within 3-5 business days.';
if (!faq.includes(oldFaqRet)) throw new Error('FAQ: 退货句子没匹配上');
faq = faq.replace(oldFaqRet, newFaqRet);
write('faq.body.html', faq);

// ---------- 3. Shipping Policy：关税商家承担 ----------
let sp = read('shipping_policy.new.html');
const anchor = '<p>All prices and charges are in Singapore dollars (SGD).';
const duties = `<p><strong>Duties and Import Taxes</strong></p>
<p>Any customs duties or import taxes charged by the destination country are paid by us, not by you. You will not be asked to pay additional import charges to receive your order. If a carrier ever asks you for such a charge, pay it and contact support@wardrobeclear.com — we will reimburse it.</p>
`;
if (!sp.includes(anchor)) throw new Error('Shipping Policy: 锚点没匹配上');
sp = sp.replace(anchor, duties + anchor);
write('shipping_policy.v2.html', sp);

// ---------- 生成三个 mutation ----------
const mk = (id, body, file) => write(file, `mutation {
  pageUpdate(id: "${id}", page: { body: ${JSON.stringify(body)} }) {
    page { id handle updatedAt }
    userErrors { field message }
  }
}
`);

mk('gid://shopify/Page/167011713257', rp, 'm_rp.graphql');
mk('gid://shopify/Page/166767722729', faq, 'm_faq2.graphql');
mk('gid://shopify/Page/167011746025', sp, 'm_sp.graphql');

console.log('return-policy 3-5 days:', rp.includes('within 3-5 business days'), '| 10 days 残留:', rp.includes('within 10 business days'));
console.log('return-policy 退货地址 :', rp.includes('send you the return address'));
console.log('faq 3-5 days           :', faq.includes('within 3-5 business days'));
console.log('shipping 关税商家承担  :', sp.includes('paid by us, not by you'));
