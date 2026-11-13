# 03 · 退货 / 换货 / 退款（Returns, exchanges & refunds）

> 适用店铺：glomyx.com（英文回复）｜版本：v1.0 · 2026-11-12
> 适用场景：客户想退、想换、问退款进度、说商品损坏/错发
> 依据页面（发送前逐条核对；快照 `policy-snapshots/2026-11-12/return-policy.txt`）：
> - https://glomyx.com/pages/return-policy
> 本模板不新增任何政策页以外的承诺。

## 1. 适用 / 不适用

- 适用：撤回/退货申请、换货请求、退款到账时间、损坏/错发/漏发
- 不适用：客户已放话 chargeback / 律师 / 平台投诉 → **C 级，立即上报老板**，不要套模板
- 注意：**14 天撤回权只写 EU 消费者**；UK/CH/NO 客户的法定权利页面未写 → 用中性表述（见 §4）

## 2. 英文正文

**Subject:** Re: Return request — Glomyx order {{order_number}}

~~~
Hi {{customer_name}},

Thanks for reaching out, and sorry the item did not work out for you.

You can return eligible items within 14 calendar days of receiving them (EU consumers, no reason needed). To start a return, reply to this email with your order number and we will send you the return address and the return instructions. Please do not send anything back before you contact us.

To be accepted, the item must be in the condition you received it: unused, with the original packaging, tags and accessories, together with proof of purchase. You may handle and inspect the item as you would in a shop; you are liable for any diminished value caused by handling beyond what is reasonably necessary. Custom-made or personalised items are excluded.

Return shipping: if you are returning under your 14-day right of withdrawal or because you changed your mind, you are responsible for the cost of returning the goods. If the item is damaged, defective or incorrect, we cover that cost.

Refunds: after we receive and inspect your return, we will notify you by email. If the return is approved, we refund the price you paid for the goods within 10 business days after we receive the returned goods, and your bank may take an additional 3–5 business days to post the refund. Refunds go back to your original payment method. If only part of your order is affected, we refund the affected items.

If anything is unclear, just reply to this email and we will help.

Best regards,
Glomyx Support Team
~~~

## 3. 依据对照

| 英文承诺 | 政策页原句（/pages/return-policy，2026-11-12） |
|---|---|
| 14 calendar days, no reason（EU） | §2："If you are a consumer in the European Union, you have the right to withdraw from this contract within 14 calendar days of receiving the goods, without giving any reason." |
| 先联系再寄回 | §4："Email support@glomyx.com before sending anything back. We will reply with the return address and return instructions." |
| 退货状态要求 | §3："unused, with the original packaging, tags and accessories, together with proof of purchase"；"reasonable inspection…allowed"；"liable for any diminished value" |
| 定制品除外 | §3："Custom-made or personalised items are excluded from the right of withdrawal" |
| 退货运费责任 | §5："you are responsible for the cost of returning the goods"；"If the return is due to our fault…we cover the return shipping cost." |
| 退款 10 个工作日 + 银行 3–5 | §6："refund…within 10 business days after we receive the returned goods. Your bank may take an additional 3–5 business days to post the refund." |
| 原路退回 | §6："Refunds are issued to the original payment method." |
| 部分退款 | §6："If only part of your order is affected, we will issue a partial refund for the affected items." |

## 4. 不能说的话 / 待确认

- ❌ 不承诺"30 天"、"随时可退"、"无理由无限期退"——本店是 **14 个日历日（EU）**
- ❌ 不对 UK/CH/NO 客户许诺 14 天撤回权——页面只写 EU 消费者；这些国家法定权利 **[待老板确认]**
- ❌ 不承诺"先退款后寄回"——政策页只写收到并验收后 10 个工作日；免寄回仅限 §6 列明情形
- ❌ 不承诺免退货运费（客户原因时是客户付）
- ❌ 不写具体退货地址——**必须让客户先来信索取**（页面未公开地址）
- ⚠️ 换货：页面只写"损坏/错发可补发或退款二选一"；**客户单纯想换尺码/颜色 → [待老板确认]**（本店普货，是否支持换货未定）
- ⚠️ 退款必须走支付渠道，执行前需老板批准

## 5. 变量

| 变量 | 必填 | 说明 |
|---|---|---|
| {{customer_name}} | 否 | — |
| {{order_number}} | 是 | 没有就先要 |
| （无签名变量） | — | 落款固定 **Glomyx Support Team**（不署个人名、不带邮箱行） |