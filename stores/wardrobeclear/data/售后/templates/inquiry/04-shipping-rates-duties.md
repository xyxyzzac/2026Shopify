# 04 · 运费与关税（Shipping Rates & Duties）

> 适用店铺：wardrobeclear.com（英文回复）
> 版本：v1.2 · 2026-11-13（运输时效统一 10–17 + 预估保护句）
> 适用场景：客户问"运费多少 / 为什么有运费 / 满多少免邮 / 关税谁付 / 会不会到付再收钱 / 四币种价格"
> 依据页面：https://wardrobeclear.com/pages/shipping-policy
> 铁律：金额与口径必须与 Shipping Policy 原文一致；四币种为 approximate，结账以 USD 为准。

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
| EUR | €6.49 | €27.49 |
| GBP | £5.49 | £23.49 |
| CAD | C$9.49 | C$40.99 |

Amounts in currencies other than the store currency are approximate and are converted at checkout. Orders are charged in USD at checkout, and the exact rate for your address is shown before you pay.

We offer one shipping service: Express. Orders are processed within 3 business days, and delivery after dispatch is estimated at 10–17 business days. Delivery times are estimates and may vary depending on destination and customs processing.

All prices include applicable duties and taxes. You will not be asked to pay any additional fees on delivery. If a carrier ever asks you for such a charge, pay it and email us at support@wardrobeclear.com — we will reimburse it.

You can read the full Shipping Policy here:
https://wardrobeclear.com/pages/shipping-policy

Best regards,
WardrobeClear Support Team
~~~

## 3. 中文注释（依据对照）

| 英文承诺/数字 | 依据（/pages/shipping-policy 原文） |
|---|---|
| USD $6.99 / 满 $30 免 | #shipping-rates 表格：「$6.99」「$30.00」 |
| EUR €6.49 / €27.49；GBP £5.49 / £23.49；CAD C$9.49 / C$40.99 | #shipping-rates 四币种表格 |
| approximate / converted at checkout | #shipping-rates：「Amounts in currencies other than the store currency are approximate and are converted at checkout.」 |
| 订单按 USD 结算 | #shipping-rates：「Orders are charged in USD at checkout. The exact rate for your address is shown before you pay.」 |
| 唯一服务 Express；处理 3 个工作日；运输统一 10–17 个工作日 | #processing-time / #delivery-time / #shipping-method |
| 关税已含、不会到付加收、被收可报销 | #duties-and-import-taxes：「All prices include applicable duties and taxes. You will not be asked to pay any additional fees on delivery... we will reimburse it.」 |

## 4. 不能说的话 / 待确认

- 不写旧价（$15 / $9.99 / Standard / 三档运费）——已作废。
- 不承诺"免运费"给低于 $30 的订单；不承诺改价/退运费（政策页无）。
- 四币种金额一律标 approximate；不要把它说成结账实际扣款币种（实际按 USD）。
- **操作提醒（不发客户）**：事实库标注"进口关税/增值税（DDP）物流侧尚未验证"；如客户实际被收费，按页面承诺报销，但需上报老板确认执行方式。
- [待老板确认] 承运商加收费用报销的具体流程/时限（政策页未写）。

## 5. 变量

| 变量 | 含义 |
|---|---|
| {{customer_name}} | 客户名 |
| {{agent_name}} | 署名 |
