const fs=require("fs");
const dir="stores/tz10ag-fj/data/refund-30d/";
const before=fs.readFileSync(dir+"before-policy.html","utf8");
const count=(s,n)=>s.split(n).length-1;

const body=`<p><strong>Return &amp; Refund Policy</strong></p>
<p>Last updated: 28 November 2026</p>
<p>Glomyx is a brand operated by Phonixtech Co., Limited. In this policy, "we", "us" and "our" refer to Glomyx. This policy applies to all orders placed on this website.</p>
<p>We want you to be happy with your order. This policy explains the return conditions, return process and refund timelines that apply to orders placed on this website, including our 30-day return and exchange window and your statutory 14-day right of withdrawal as an EU consumer.</p>
<p><strong>1. Order cancellation (before shipping)</strong></p>
<p>You can cancel your order for a full refund (including any shipping paid) at any time before it is shipped. Email us at <a href="mailto:support@glomyx.com">support@glomyx.com</a> with your order number. Approved cancellations are refunded within 5\u20137 business days after approval; your bank may take an additional 3\u20135 business days to post the refund.</p>
<p><strong>2. 30-day returns (our voluntary policy for all customers)</strong></p>
<p>We accept returns and exchanges within <strong>30 calendar days</strong> of delivery, for any reason. This 30-day window is our own voluntary policy: it applies to every customer, in every country we ship to, and it is longer than the statutory minimum described in section 3 below.</p>
<p>To be eligible for a return, the goods must be in the condition you received them: unused, with the original packaging, tags and accessories, together with proof of purchase. You may handle and inspect the goods as you would in a shop \u2014 reasonable inspection to establish the nature, characteristics and functioning of the goods is allowed. You are liable for any diminished value caused by handling beyond what is reasonably necessary.</p>
<p>Custom-made or personalised items are excluded from the return and exchange window described in this section.</p>
<p><strong>3. Your 14-day right of withdrawal (EU consumers)</strong></p>
<p>If you are a consumer in the European Union, you have the right to withdraw from this contract within <strong>14 calendar days</strong> of receiving the goods, without giving any reason. The withdrawal period ends 14 calendar days after the day on which you (or a third party other than the carrier and indicated by you) receive the goods. To exercise your right, simply notify us at <a href="mailto:support@glomyx.com">support@glomyx.com</a> with a clear statement (for example, an email) before the period ends. This does not affect your statutory rights.</p>
<p>The 30-day window described in section 2 is additional to this right. It does not replace, extend or limit your statutory 14-day right of withdrawal, and you may always rely on the statutory right instead.</p>
<p><strong>4. How to return an item</strong></p>
<p>Please email <a href="mailto:support@glomyx.com">support@glomyx.com</a> before sending anything back. We will reply with the return address and return instructions. Do not send items back without contacting us first \u2014 returns sent without prior contact may be delayed or refused.</p>
<p><strong>5. Who pays the return shipping cost</strong></p>
<ul>
<li>If you return an item within our 30-day window, or exercise your 14-day right of withdrawal: you are responsible for the cost of returning the goods (the actual cost charged by the carrier you choose).</li>
<li>If the return is due to our fault (damaged, defective or incorrect item): we cover the return shipping cost.</li>
</ul>
<p><strong>6. Refunds</strong></p>
<p>After we receive and inspect your return, we will notify you by email. If your return is approved, we will refund the price you paid for the goods (and the standard delivery cost, where you exercised your right of withdrawal) within <strong>10 business days after we receive the returned goods</strong>. Your bank may take an additional 3\u20135 business days to post the refund to your account.</p>
<p>If we approve a refund without requiring you to return the goods (for example, damaged, defective or incorrect items verified by photos, an item that has not arrived, or a cancelled order that has not shipped), we will process the refund within <strong>5\u20137 business days after approval</strong>, plus 3\u20135 business days for your bank to post it.</p>
<p>Refunds are issued to the original payment method. If only part of your order is affected, we will issue a partial refund for the affected items.</p>
<p><strong>7. Damaged, defective, incorrect or missing items</strong></p>
<p>If your order arrives damaged, defective or incorrect, please contact us within a reasonable time (we recommend within 7 days of delivery) at <a href="mailto:support@glomyx.com">support@glomyx.com</a> with your order number and photos. Once we have verified the issue, you can choose between a replacement and a refund. We will not require you to return the item unless we ask you to, and in that case we will cover the return shipping cost.</p>
<p>If an item does not arrive, please contact us and we will investigate with the carrier; once the issue is confirmed, we will arrange a replacement or a refund.</p>
<p><strong>8. Late or missing refunds</strong></p>
<p>If you have not received your refund within the timelines above, first check your bank account, then contact your card issuer (refunds can take extra business days to post), and then contact us at <a href="mailto:support@glomyx.com">support@glomyx.com</a> with your order number.</p>
<p><strong>9. Contact us</strong></p>
<p>Email: <a href="mailto:support@glomyx.com">support@glomyx.com</a>. We usually reply within 1\u20132 business days.</p>`;

fs.writeFileSync(dir+"canonical.html",body);
const checks={
  chars:body.length,
  thirtyCal:count(body,"30 calendar days"),
  fourteenCal:count(body,"14 calendar days"),
  tenBd:count(body,"10 business days"),
  fiveSevenBack:[count(before,"5\u20137 business days"),count(body,"5\u20137 business days")],
  threeFive:[count(before,"3\u20135 business days"),count(body,"3\u20135 business days")],
  sec30:body.indexOf("2. 30-day returns")>=0,
  sec14:body.indexOf("3. Your 14-day right of withdrawal (EU consumers)")>=0,
  notLimit:body.indexOf("does not replace, extend or limit")>=0,
  mailto:count(body,"support@glomyx.com"),
};
console.log(JSON.stringify(checks,null,1));
