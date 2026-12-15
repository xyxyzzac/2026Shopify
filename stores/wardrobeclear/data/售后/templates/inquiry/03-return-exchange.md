# 03 · 退货 / 换货咨询（Return & Exchange Inquiry）

> 适用店铺：wardrobeclear.com（英文回复）
> 版本：v1.0 · 2026-11-12
> 适用场景：客户问"怎么退 / 能不能退 / 退货条件 / 谁付运费 / 退款多久到账 / 能不能换码"
> 依据页面：https://wardrobeclear.com/pages/return-policy
> 铁律：只按 Return Policy 原文回复；**换货未在政策页写明 → 不承诺换货**。

## 1. 适用场景

- 客户询问退货窗口、条件、流程、运费责任、退款时效；
- 客户想换尺码/换颜色（按退货退款处理或 [待老板确认]）；
- 客户询问部分退款 / 不适用商品。

不适用：已退货但未收到退款（按 Return Policy 第 8 节"Late or Missing Refunds"答复）、质量问题索赔（按售后模板 05/06）、拒付威胁（升级）。

## 2. 英文正文

**Subject:** Re: Return / refund request for your WardrobeClear order {{order_number}}

~~~
Hi {{customer_name}},

Thanks for reaching out. Here is how returns and refunds work at WardrobeClear:

- Return window: you can request a return and refund within 30 days of receiving your order.
- Eligibility: items must be unused and unworn, in the same condition that you received them, in their original packaging with all tags still attached, and returned with your order number or order confirmation.
- How to start: email us at support@wardrobeclear.com with your order number and the reason for your return. We reply within 1 business day, Monday to Friday, with the return address and instructions. Please do not ship items back before receiving our confirmation.

Return shipping:
- If the return is due to a reason on your side (for example, you changed your mind or ordered the wrong size), you are responsible for the return shipping cost. The cost is the actual amount charged by the carrier you choose.
- If the item arrived damaged, defective or incorrect, we cover the return shipping cost. Please email us a photo of the item and we will arrange a replacement or a full refund; in these cases we may not require the item to be returned.

Refund timing: once we receive your returned item, we will issue your refund within 10 business days. Refunds are issued to the original payment method only. Your bank or card issuer may take up to 7 business days to post the credit to your statement.

You can read the full policy here:
https://wardrobeclear.com/pages/return-policy

If you would like a different size and the item is eligible, the simplest way is to place a new order for the size you want and return the original item for a refund. [待老板确认：换货政策未在政策页写明]

Best regards,
{{agent_name}}
WardrobeClear Support
~~~

## 3. 中文注释（依据对照）

| 英文承诺 | 依据（/pages/return-policy 原文） |
|---|---|
| 30 天窗口 | #return-window：「You can request a return and refund within **30 days** of receiving your order.」 |
| 退货条件 | #return-eligibility：unused and unworn / original packaging / all tags / order number |
| 邮件申请、1 个工作日内回复地址 | #how-to-start-a-return：「Email support@wardrobeclear.com with your order number and the reason... We reply within **1 business day**, Monday to Friday, with the return address and instructions.」 |
| 未确认前不要寄回 | #how-to-start-a-return：「Please do not ship items back before receiving our confirmation.」 |
| 客户原因客户付运费；损坏/错发我方付 | #return-shipping 两条 bullet |
| 收到退货后 10 个工作日退款；银行入账 up to 7 business days | #refund-timing |
| 部分退款 | #partial-refunds |
| 不适用商品 | #items-not-eligible-for-refund |

## 4. 不能说的话 / 待确认

- **换货**：政策页只写退货退款，未写换货流程 → 英文正文中的换货句已标 [待老板确认]，发送前必须删掉或由老板确认。
- 不承诺"退运费"给客户原因退货；不承诺退到非原支付方式。
- 不提前给退货地址（政策页写：确认后回复地址）。
- 不承诺加急退款/当天退款。
- **操作提醒（不发客户）**：支付通道 Oceanpayment 未接入，退款实际执行能力待老板确认；如客户已付款且需退款，先上报老板，不要只凭页面承诺自行操作。
- [待老板确认] 退货地址真实值（政策页承诺邮件回复地址；事实库写"退货地址待落实"）。
- [待老板确认] 换货是否提供（政策页无）。

## 5. 变量

| 变量 | 含义 |
|---|---|
| {{customer_name}} | 客户名 |
| {{order_number}} | 订单号 |
| {{agent_name}} | 署名：按班次填 `Emma`（白班 08:00–20:00 CST）/ `Lucas`（夜班 20:00–08:00 CST）；同一线程不换人 |
