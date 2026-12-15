# 04 · 运费与关税（Shipping rates & customs duties）

> 适用店铺：glomyx.com（英文回复）｜版本：v1.1 · 2026-11-29（依据页脚注的处理时间改 **2 business days**，董事长 2026-11-29）
> 适用场景：客户问运费多少、有没有免邮、会不会被收关税
> 依据页面：https://glomyx.com/pages/shipping-delivery（§1 运费 / §6 关税，2026-11-12）
> 本模板不新增任何政策页以外的承诺。

## 1. 适用 / 不适用

- 适用：下单前问运费/免邮门槛；下单后问"为什么收我运费"；问关税
- 不适用：客户说"你们多收钱了/被收两次运费" → 先要订单号核对，**不在这封里承诺退差额**，升级老板

## 2. 英文正文

**Subject:** Re: Shipping cost and delivery — Glomyx

~~~
Hi {{customer_name}},

Thanks for getting in touch. Here is how shipping works for Glomyx orders:

- We currently ship to Europe — the European Union (27 countries), the United Kingdom, Switzerland and Norway.
- Shipping cost: €3.99 for orders of €0.01–€28.99. Orders of €29.00 or more ship free.
- The final shipping cost for your order is calculated and displayed at checkout before you pay.
- Delivery is estimated at 9–16 business days after dispatch.
- Customs: for destinations outside the European Union (the United Kingdom, Switzerland and Norway), your local customs authority may charge import duties or taxes. These are not included in the product price or shipping cost and are the responsibility of the recipient.

You can read the full details here:
https://glomyx.com/policies/shipping-policy

If you have any questions, just reply to this email.

Best regards,
{{agent_name}}
Glomyx Support
~~~

## 3. 依据对照

| 英文承诺 | 政策页原句（live `/policies/shipping-policy`，2026-11-26 实抓） |
|---|---|
| 结账范围：30 个欧洲国家 | 2026-11-30 运营实测 `markets` 与 `shipsToCountries` 一致：结账只支持 EU27 + UK + CH + NO；美国/加拿大/澳洲/新西兰/墨西哥不在清单。政策页 §3 另列 US/CA/EU、澳新、中南美档位只是表格，不代表能下单（证据 `stores/tz10ag-fj/data/店铺/markets-2026-11-30.json`） |
| €3.99（€0.01–€28.99） | §1："Order value €0.01 – €28.99: shipping €3.99" |
| ≥€29 免运费 | §1："Order value €29.00 or more: free shipping" |
| 最终以结账页为准 | §1："The final shipping cost for your order is calculated and displayed at checkout before you pay." |
| 9–16 个工作日 | §3 表格："Europe, UK \| 9–16 business days"（旧 `/pages/shipping-delivery` 已停用） |
| EU 外关税由收件人承担 | §6："your local customs authority may charge import duties or taxes. These charges are not included in the product price or shipping cost and are the responsibility of the recipient." |

## 4. 不能说的话 / 待确认

- ❌ 不写"全球免邮"、"所有订单免邮"、"满 €X 免邮"以外的门槛（唯一门槛 **€29.00**）
- ❌ 不写"我们承担关税/包税"——§6 明确由收件人承担（DDP/DDU 最终口径 [待老板确认]）
- ❌ 不写美元/其他币种（本店 **EUR**）
- ❌ 不承诺"免运费补偿"——多收/争议 → 要订单号 → 升级老板，**多收必退需老板批**
- ❌ 不写"我们发美国/加拿大/其他地方"——只发欧洲 30 国

## 5. 变量

| 变量 | 必填 | 说明 |
|---|---|---|
| {{customer_name}} | 否 | — |
| {{agent_name}} | 是 | 署名：白班 `Emma`（08:00–20:00 CST）/ 夜班 `Lucas`（20:00–08:00 CST）；同一线程不换人 |