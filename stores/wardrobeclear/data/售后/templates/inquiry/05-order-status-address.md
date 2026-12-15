# 05 · 订单状态 / 改地址（Order Status & Address Change）

> 适用店铺：wardrobeclear.com（英文回复）
> 版本：v1.3 · 2026-11-25（运输时效按目的地分档：EU/UK 9–16、CA/USA 10–17、澳新 11–18、墨中美南美及其他 15–30 + 预估保护句）
> 适用场景：客户问"我的订单到哪了 / 发货了吗 / 能不能改地址 / 改收货信息"
> 依据页面：https://wardrobeclear.com/policies/shipping-policy、https://wardrobeclear.com/pages/contact-us（`/pages/shipping-policy` 2026-11-26 已同表，仍不作依据）
> 铁律：**改地址/拦截政策未在政策页写明 → 不自行承诺，标 [待老板确认]。**

## 1. 适用场景

- 客户查询订单状态（未发货 / 已发货 / 运输中）；
- 客户要改收货地址（发货前 / 发货后）；
- 客户要改收件人姓名/电话（同改地址逻辑）。

不适用：要求取消订单（政策页未写取消规则 → [待老板确认]）、物流停滞索赔（售后模板 03）。

## 2. 英文正文

**Subject:** Re: Your WardrobeClear order {{order_number}} — status / address change

~~~
Hi {{customer_name}},

Thanks for reaching out. I can help check your order.

Orders are processed within 3 business days of being placed. Once your order has been dispatched, you will receive a shipping confirmation email; delivery after dispatch is estimated at 9–16 business days for Europe and the UK, 10–17 for Canada and the USA, 11–18 for Australia and New Zealand, and 15–30 for Mexico, Central and South America and the rest of the world. Delivery times are estimates and may vary depending on destination and customs processing.

If your order has not yet been dispatched and you need to change the delivery address, please send us the corrected address as soon as possible and we will check whether it can still be updated. If your order has already been dispatched, we are not able to change the delivery address. [待老板确认：发货后拦截/改址政策未在政策页写明]

Please reply with your order number if you have not included it, and we will check the current status for you.

Best regards,
{{agent_name}}
WardrobeClear Support
~~~

## 3. 中文注释（依据对照）

| 英文内容 | 依据 |
|---|---|
| 处理 3 个工作日 | /policies/shipping-policy#processing-time：「Orders are processed within **3 business days** of being placed.」 |
| 发货后收到 shipping confirmation email | /policies/shipping-policy#tracking：「Once your order has been dispatched, you will receive a shipping confirmation email.」 |
| 运输时效按目的地分档（发货后） | /policies/shipping-policy#delivery-time（2026-11-25 改版）：Europe/UK 9–16、Canada/USA 10–17、Australia/NZ 11–18、Mexico/Central/South America 15–30、Rest of the world 15–30 business days |
| 回复时效（如需追加） | /pages/contact-us#response-time：「We reply within 1 business day, Monday to Friday.」 |
| 改地址（发货前"check"、发货后不可改） | **政策页没有写改地址/拦截规则** → 英文正文只做谨慎表述，且该句已标 [待老板确认]；发送前必须由老板确认或删除 |

## 4. 不能说的话 / 待确认

- 不承诺"一定能改地址"；发货后不承诺拦截成功/转寄。
- 不承诺取消订单；政策页无取消规则（Terms 只写商家可在发货前拒绝/取消订单，非客户取消权）→ [待老板确认]。
- 不编造物流轨迹/仓库进度。
- [待老板确认] 发货前改地址的实际操作可行性（Shopify 后台/承运商侧）。
- [待老板确认] 发货后拦截/改址是否提供、费用谁承担。
- 客户要求"保证今天发/某天前到" → 升级，不承诺。

## 5. 变量

| 变量 | 含义 |
|---|---|
| {{customer_name}} | 客户名 |
| {{order_number}} | 订单号 |
| {{agent_name}} | 署名：按班次填 `Emma`（白班 08:00–20:00 CST）/ `Lucas`（夜班 20:00–08:00 CST）；同一线程不换人 |
