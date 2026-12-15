# 01 · 物流时效询问（Shipping Time Inquiry）

> 适用店铺：wardrobeclear.com（英文回复）
> 版本：v1.3 · 2026-11-25（运输时效按目的地分档：EU/UK 9–16、CA/USA 10–17、澳新 11–18、墨中美南美及其他 15–30 + 预估保护句）
> 适用场景：客户问"什么时候发货 / 多久到 / 怎么查跟踪 / 我的包裹到哪了"
> 依据页面（发送前逐条核对原文）：
> - https://wardrobeclear.com/policies/shipping-policy（时效表全文以此页为准，2026-11-25 已改版）
> - https://wardrobeclear.com/pages/shipping-policy（该页已于 2026-11-26 换成同一张表，但仍只以 `/policies/` 为依据）
> 说明：所有数字/承诺必须来自下列政策页原文；本模板不新增任何承诺。

## 1. 适用场景

- 客户询问处理时间、运输时间、追踪方式；
- 客户问"什么时候能到"，但没有要求保证某天前送达；
- 客户问 tracking 为什么还没更新（先按本模板解释规则，不编造物流轨迹）。

不适用：要求承诺具体到达日期 / 已超 3 个工作日未发货且需催单 / 物流停滞索赔 → 按既有售后模板（01/02/03）或升级老板。

## 2. 英文正文

**Subject:** Re: Your WardrobeClear order {{order_number}} — shipping times

~~~
Hi {{customer_name}},

Thanks for reaching out. Here is how shipping works for WardrobeClear orders:

- Processing time: orders are processed within 3 business days of being placed.
- Delivery time after dispatch, by destination: Europe and the UK 9–16 business days; Canada and the USA 10–17 business days; Australia and New Zealand 11–18 business days; Mexico, Central and South America and the rest of the world 15–30 business days.
- Once your order has been dispatched, you will receive a shipping confirmation email.

You can read the full details, including destinations and rates, in our Shipping Policy:
https://wardrobeclear.com/policies/shipping-policy

If your tracking information has not updated for more than 7 business days, please reply to this email and we will check with the carrier.

Delivery times are estimates and may vary depending on destination and customs processing. Please note that delivery times may also vary due to local postal services in the destination country, so we cannot guarantee a specific delivery date.

Best regards,
{{agent_name}}
WardrobeClear Support
~~~

## 3. 中文注释（依据对照）

| 英文承诺/数字 | 依据（政策页 + 原文） |
|---|---|
| 处理时间 3 个工作日 | /policies/shipping-policy#processing-time：「Orders are processed within **3 business days** of being placed.」 |
| 运输时效按目的地分档（发货后） | `/policies/shipping-policy` #delivery-time（2026-11-25 改版）：「Europe, UK 9–16 business days；Canada, USA 10–17 business days；Australia, New Zealand 11–18 business days；Mexico, Central America, South America 15–30 business days；Rest of the world 15–30 business days」；「Delivery times may vary due to customs processing and local postal services in the destination country.」 |
| 预估保护句 | /policies/shipping-policy#delays：「Although we aim to meet our delivery estimates…」；Lead 2026-11-12 要求统一加此句 |
| 发货后收到 shipping confirmation email | /policies/shipping-policy#tracking：「Once your order has been dispatched, you will receive a shipping confirmation email.」 |
| 追踪 7 个工作日未更新可联系查询 | /policies/shipping-policy#tracking：「If your tracking information has not updated for more than 7 business days, email us and we will check with the carrier.」 |
| 不承诺具体到达日期 | 政策页未给出 guaranteed delivery date；#delivery-time 明确时效可能因清关/当地邮政变化 |
| 回复时效（如需追加一句） | /pages/contact-us#response-time：「We reply within 1 business day, Monday to Friday.」 |

## 4. 不能说的话 / 待确认

- 不写「guaranteed delivery」「will arrive by {{date}}」——政策页无此承诺。
- 不编造物流轨迹（清关中/派送中）；没有承运商数据就不说。
- 客户要求承诺具体日期、或已超过 3 个工作日仍未发货 → 升级处理，不自行承诺。
- 不主动承诺退款/补发/优惠券（政策页无此内容；如涉及按 Return Policy 或升级老板）。
- [待老板确认] 承运商名称/追踪链接模板变量：政策页只承诺发货确认邮件，未写具体承运商。

## 5. 变量

| 变量 | 含义 |
|---|---|
| {{customer_name}} | 客户名（只取名字） |
| {{order_number}} | 订单号，如 #10234 |
| {{agent_name}} | 署名，按发信时刻班次填 `Emma`（白班 08:00–20:00 CST）或 `Lucas`（夜班 20:00–08:00 CST）；同一线程不换人 |
