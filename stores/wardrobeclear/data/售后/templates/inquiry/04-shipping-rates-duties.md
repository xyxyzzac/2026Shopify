# 04 · 运费与关税（Shipping Rates & Duties）

> 适用店铺：wardrobeclear.com（英文回复）
> 版本：v1.3 · 2026-11-25（运输时效按目的地分档；**对客不再引用 EUR/GBP/CAD 近似价**，只报 USD，其他币种让客户看结账页）
> 适用场景：客户问"运费多少 / 为什么有运费 / 满多少免邮 / 关税谁付 / 会不会到付再收钱 / 四币种价格"
> 依据页面：https://wardrobeclear.com/policies/shipping-policy（`/pages/shipping-policy` 2026-11-26 已同表，仍不引用其数字）
> 铁律：金额只报 USD（$6.99 / 满 $30 免）；其他币种一律「以结账页显示为准」，不手写近似价。

## 1. 适用场景

- 客户询问运费、免邮门槛、币种换算；
- 客户问关税/进口税/到付费用由谁承担；
- 客户拿到的金额与页面不一致（先核对订单，多收必退，上报老板）。

不适用：客户已被承运商加收费用并带 chargeback/dispute 词 → 升级（售后模板 09）。

## 2. 英文正文

**Subject:** Re: Shipping rates and duties for your WardrobeClear order

~~~
Hi {{customer_name}},

Thanks for reaching out. Here are our current shipping rates:

| Currency | Express shipping | Free shipping threshold |
|---|---|---|
| USD | $6.99 | $30.00 |

We charge in USD. If you browse in another currency, the amount shown to you is an approximation — the exact rate for your address and currency is shown at checkout before you pay.

We offer one shipping service: Express. Orders are processed within 3 business days, and delivery after dispatch is estimated at 9–16 business days for Europe and the UK, 10–17 for Canada and the USA, 11–18 for Australia and New Zealand, and 15–30 for Mexico, Central and South America and the rest of the world. Delivery times are estimates and may vary depending on destination and customs processing.

All prices include applicable duties and taxes. You will not be asked to pay any additional fees on delivery. If a carrier ever asks you for such a charge, pay it and email us at support@wardrobeclear.com — we will reimburse it.

You can read the full Shipping Policy here:
https://wardrobeclear.com/policies/shipping-policy

Best regards,
{{agent_name}}
WardrobeClear Support
~~~

## 3. 中文注释（依据对照）

| 英文承诺/数字 | 依据（/policies/shipping-policy 原文，2026-11-25 改版） |
|---|---|
| USD $6.99 / 满 $30 免 | #shipping-rates 表格：「$6.99」「$30.00」 |
| 其他币种不手写近似价 | 页面四币种表为 approximate：`Amounts in currencies other than the store currency are approximate and are converted at checkout.`；客服口径：只报 USD，其余让客户看结账页 |
| 唯一服务 Express；处理 3 个工作日；运输按目的地分档 | #processing-time / #delivery-time / #shipping-method（Europe,UK 9–16；Canada,USA 10–17；Australia,NZ 11–18；Mexico/Central/South America 15–30；Rest of the world 15–30 business days） |
| 关税已含、不会到付加收、被收可报销 | #duties-and-import-taxes：「All prices include applicable duties and taxes. You will not be asked to pay any additional fees on delivery... we will reimburse it.」 |

## 4. 不能说的话 / 待确认

- 不写旧价（$15 / $9.99 / Standard / 三档运费）——已作废。
- 不承诺"免运费"给低于 $30 的订单；不承诺改价/退运费（政策页无）。
- 只报 USD（$6.99 / 满 $30 免）；**不手写 EUR/GBP/CAD 近似价**（€6.49 / £5.49 / C$9.49 等），其他币种只说「以结账页为准」。
- 不写「统一时效」这类旧说法；时效按收件地址分档（9–16 / 10–17 / 11–18 / 15–30 个工作日）。
- **操作提醒（不发客户）**：事实库标注"进口关税/增值税（DDP）物流侧尚未验证"；如客户实际被收费，按页面承诺报销，但需上报老板确认执行方式。
- [待老板确认] 承运商加收费用报销的具体流程/时限（政策页未写）。

## 5. 变量

| 变量 | 含义 |
|---|---|
| {{customer_name}} | 客户名 |
| {{agent_name}} | 署名：按班次填 `Emma`（白班 08:00–20:00 CST）/ `Lucas`（夜班 20:00–08:00 CST）；同一线程不换人 |
