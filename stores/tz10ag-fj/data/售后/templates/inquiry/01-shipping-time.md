# 01 · 物流时效询问（Shipping time inquiry）

> 适用店铺：glomyx.com（英文回复）｜版本：v1.3 · 2026-11-30（结账 30 国已用数据定案；美国/加拿大/澳洲/新西兰不在内，话术按「以结账页为准」；时效仍 9–16、处理 2 个工作日）
> 适用场景：客户问"多久发货 / 多久能到 / 怎么查跟踪 / 物流为什么没更新"
> 依据页面（发送前逐条核对原句）：
> - https://glomyx.com/policies/shipping-policy（2026-11-25 改版，§3 时效表）
> - ⚠️ `https://glomyx.com/pages/shipping-delivery` 已于 2026-11-28 换成同一张表，但仍**不作依据、不给客户这个链接**（以 `/policies/` 为准）
> 本模板不新增任何政策页以外的承诺。

## 1. 适用 / 不适用

- 适用：处理时间、运输时间、tracking 获取方式、物流暂未更新
- 不适用：要求承诺具体到达日 / 已超过 2 个工作日未发货 → 见 §4；丢件、破损 → 走 03 模板

## 2. 英文正文

**Subject:** Re: Shipping time for your Glomyx order {{order_number}}

~~~
Hi {{customer_name}},

Thanks for reaching out. Here is how shipping works for Glomyx orders:

- Processing time: orders are processed within 2 business days after payment is confirmed.
- Delivery time: delivery takes 9–16 business days after dispatch. We currently ship to Europe — the European Union (27 countries), the United Kingdom, Switzerland and Norway. Our checkout lists every country we can deliver to, so the list there is the one to go by.
- Tracking: once your order has been dispatched, we will send you an email with a tracking number. You can also track your package on the carrier's website.

You can read the full details in our Shipping policy:
https://glomyx.com/policies/shipping-policy

Delivery times are estimates and may occasionally be affected by customs processing, carrier delays, bad weather or other events beyond our control. If your order is delayed, please reply to this email with your order number and we will help track it.

Best regards,
{{agent_name}}
Glomyx Support
~~~

## 3. 依据对照

| 英文承诺 | 政策页原句（live `/policies/shipping-policy` §3，2026-11-25 改版） |
|---|---|
| 2 business days | §2："Orders are processed within 2 business days after payment is confirmed." |
| 9–16 business days after dispatch | §3 表格："Europe, UK \| 9–16 business days"（政策页 2026-11-30 起不再写处理时间脚注，处理时效见本模板） |
| 配送范围：欧洲 30 国 | 结账实际支持 30 个国家（EU27 + UK + CH + NO），`markets` 与 `shipsToCountries` 两处一致、`twoSourcesAgree: true`（2026-11-30 运营实测，`stores/tz10ag-fj/data/店铺/markets-2026-11-30.json`）；美国/加拿大/澳洲/新西兰/墨西哥均**不在**清单内 → 只报欧洲，别区域答「结账页能选到的国家才能下单，你的国家不在列表里说明暂未开通」 |
| tracking 邮件 | §2："You will receive a shipping confirmation email with tracking information once your order has been dispatched."；§5："When your order ships, we will send you an email with a tracking number." |
| estimates / 可能延误 | §3："Delivery times below are counted from dispatch and are estimates."；§7："Delivery times are estimates and may occasionally be affected by customs processing, carrier delays, bad weather or other events beyond our control." |
| 页面链接 | `/policies/shipping-policy` 200（2026-11-26 实抓）；`/pages/shipping-delivery` 2026-11-28 已同表，仍**不作依据** |

## 4. 不能说的话 / 待确认

- ❌ "guaranteed delivery" / "will arrive by {{date}}"——政策页无此承诺（§3 明确为 estimates）
- ❌ 具体承运商名称、具体 tracking URL 模板——页面只写 "international tracked delivery services"（§4）
- ❌ 编造轨迹（清关中 / 派送中）——没有承运商数据就不说
- ❌ 写"我们发美国/加拿大/澳洲/新西兰/全球"——Glomyx 结账只支持 30 个欧洲国家（2026-11-30 已用数据定案，不再是待定项）
- ❌ 主动说"美国暂未开通"——客户没提就不要挑明；被问到才按「结账页能选到的国家才能下单，不在列表里说明该地区暂未开通」答，不加承诺、不给开通时间
- ✅ 客户所在国不在 30 国里时，可以补一句「如果你希望我们开通你所在地区，可以回信告诉我」——只收意向，不承诺时间
- ❌ 承诺加急 / 指定日期送达——[待老板确认]（页面无加急服务）
- ⚠️ 客户说"已超过 2 个工作日还没发货" → 先查订单（走 05），不要在这封里承诺补偿

## 5. 变量

| 变量 | 必填 | 说明 |
|---|---|---|
| {{customer_name}} | 否 | 不知道名字就用 "there" |
| {{order_number}} | 是 | 主题里用；客户没给就改成 "your Glomyx order" 并在正文要订单号 |
| {{agent_name}} | 是 | 署名：白班 `Emma`（08:00–20:00 CST）/ 夜班 `Lucas`（20:00–08:00 CST）；同一线程不换人 |