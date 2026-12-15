# 03 · 退货 / 换货 / 退款（Returns, exchanges & refunds）

> 适用店铺：glomyx.com（英文回复）｜版本：v1.1 · 2026-11-28（v1.0 · 2026-11-12）
> 适用场景：客户想退、想换、问退款进度、说商品损坏/错发
> 依据页面（发送前逐条核对；2026-11-28 线上复核 `stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/policy-live-check.json`）：
> - https://glomyx.com/policies/refund-policy
> - https://glomyx.com/pages/return-policy
> **退货窗口 = 30 calendar days（董事长 2026-11-28 定，自愿承诺）；EU 法定 14 天撤回权保留、另述。**
> 本模板不新增任何政策页以外的承诺。

## 1. 适用 / 不适用

- 适用：撤回/退货申请、换货请求、退款到账时间、损坏/错发/漏发
- 不适用：客户已放话 chargeback / 律师 / 平台投诉 → **C 级，立即上报老板**，不要套模板
- 注意：**对客主口径是 30 天退货窗口（任何人都适用）**；EU 法定 14 天撤回权只在客户是 EU 消费者时补一句（见 §4）。UK/CH/NO 客户走 30 天窗口即可，不写「14 天撤回权」。

## 2. 英文正文

**Subject:** Re: Return request — Glomyx order {{order_number}}

~~~
Hi {{customer_name}},

Thanks for reaching out, and sorry the item did not work out for you.

You can return or exchange eligible items within 30 calendar days of delivery, for any reason. If you are a consumer in the European Union, you also have your statutory 14-day right of withdrawal — you can withdraw from the contract within 14 calendar days of receiving the goods, without giving any reason. To start a return, reply to this email with your order number and we will send you the return address and the return instructions. Please do not send anything back before you contact us.

To be accepted, the item must be in the condition you received it: unused, with the original packaging, tags and accessories, together with proof of purchase. You may handle and inspect the item as you would in a shop; you are liable for any diminished value caused by handling beyond what is reasonably necessary. Custom-made or personalised items are excluded.

Return shipping: if you are returning within the 30-day window (or under your EU statutory 14-day right of withdrawal) because you changed your mind, you are responsible for the cost of returning the goods. If the item is damaged, defective or incorrect, we cover that cost.

Refunds: after we receive and inspect your return, we will notify you by email. If the return is approved, we refund the price you paid for the goods within 10 business days after we receive the returned goods, and your bank may take an additional 3–5 business days to post the refund. Refunds go back to your original payment method. If only part of your order is affected, we refund the affected items.

If anything is unclear, just reply to this email and we will help.

Best regards,
{{agent_name}}
Glomyx Support
~~~

## 3. 依据对照

| 英文承诺 | 政策页原句（`/policies/refund-policy` 与 `/pages/return-policy`，2026-11-28 线上实测，两处正文逐字一致：正文 sha256 `18fa4a57…`、4,921 字符） |
|---|---|
| 30 calendar days, any reason（我们的窗口） | §2："We accept returns and exchanges within **30 calendar days** of delivery, for any reason. This 30-day window is our voluntary policy and is longer than the statutory minimum described below." |
| EU 法定 14 天撤回权（另述、不是我们的窗口） | §2："If you are a consumer in the European Union, you have the right to withdraw from this contract within **14 calendar days** of receiving the goods, without giving any reason." |
| 先联系再寄回 | §4："Email support@glomyx.com before sending anything back. We will reply with the return address and return instructions." |
| 退货状态要求 | §3："unused, with the original packaging, tags and accessories, together with proof of purchase"；"reasonable inspection…allowed"；"liable for any diminished value" |
| 定制品除外 | §3："Custom-made or personalised items are excluded from the right of withdrawal" |
| 退货运费责任 | §5："you are responsible for the cost of returning the goods"；"If the return is due to our fault…we cover the return shipping cost." |
| 退款 10 个工作日 + 银行 3–5 | §6："refund…within 10 business days after we receive the returned goods. Your bank may take an additional 3–5 business days to post the refund." |
| 原路退回 | §6："Refunds are issued to the original payment method." |
| 部分退款 | §6："If only part of your order is affected, we will issue a partial refund for the affected items." |

## 4. 不能说的话 / 待确认

- ✅ 可以写 **30 calendar days**——这是政策页 §2 的自愿承诺窗口（比法定长），对客主口径就用它
- ❌ 不承诺超过 30 天、"随时可退"、"无理由无限期退"
- ❌ 不把 EU 法定 **14 天撤回权**当我们的窗口用——它只在客户是 EU 消费者时作为法定权利补一句，写法照 §2 正文
- ❌ 不对 UK/CH/NO 客户许诺 14 天撤回权——页面只给 EU 消费者；这些国家走 30 天窗口即可
- ❌ 退款数字只抄政策页：**收到并验收后 10 business days**；免寄回情形批准后 **5–7 business days**；银行另加 **3–5 business days**。Glomyx 不写 WC 的 `up to 7 business days` 口径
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
| {{agent_name}} | 是 | 署名：白班 `Emma`（08:00–20:00 CST）/ 夜班 `Lucas`（20:00–08:00 CST）；同一线程不换人 |

## 6. 变更记录

| 版本 | 日期 | 变更 | 来源 |
|---|---|---|---|
| v1.0 | 2026-11-12 | 首版：退货窗口 14 calendar days（EU 撤回权口径），退款 10 个工作日 + 银行 3–5 | 客服 |
| v1.1 | 2026-11-28 | **退货窗口改 30 calendar days**（董事长 2026-11-28 定，自愿承诺、比法定长）；EU 法定 14 天撤回权改为「另有」补述、不再当窗口；正文、§3 依据表、§4 禁写项同步；退款数字不变（10 个工作日 / 免寄回 5–7 / 银行 3–5） | 客服 |