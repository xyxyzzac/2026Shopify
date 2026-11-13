# 01 · 物流时效询问（Shipping time inquiry）

> 适用店铺：glomyx.com（英文回复）｜版本：v1.0 · 2026-11-12
> 适用场景：客户问"多久发货 / 多久能到 / 怎么查跟踪 / 物流为什么没更新"
> 依据页面（发送前逐条核对原句；快照 `policy-snapshots/2026-11-12/shipping-delivery.txt`）：
> - https://glomyx.com/pages/shipping-delivery
> 本模板不新增任何政策页以外的承诺。

## 1. 适用 / 不适用

- 适用：处理时间、运输时间、tracking 获取方式、物流暂未更新
- 不适用：要求承诺具体到达日 / 已超过 3 个工作日未发货 → 见 §4；丢件、破损 → 走 03 模板

## 2. 英文正文

**Subject:** Re: Shipping time for your Glomyx order {{order_number}}

~~~
Hi {{customer_name}},

Thanks for reaching out. Here is how shipping works for Glomyx orders:

- Processing time: orders are processed within 3 business days after payment is confirmed.
- Delivery time: delivery takes 10–17 business days after dispatch. We currently deliver to Europe — the European Union (27 countries), the United Kingdom, Switzerland and Norway.
- Tracking: once your order has been dispatched, we will send you an email with a tracking number. You can also track your package on the carrier's website.

You can read the full details in our Shipping & Delivery page:
https://glomyx.com/pages/shipping-delivery

Delivery times are estimates and may occasionally be affected by customs processing, carrier delays, bad weather or other events beyond our control. If your order is delayed, please reply to this email with your order number and we will help track it.

Best regards,
Glomyx Support Team
~~~

## 3. 依据对照

| 英文承诺 | 政策页原句（/pages/shipping-delivery，2026-11-12） |
|---|---|
| 3 business days | §2："Orders are processed within 3 business days after payment is confirmed." |
| 10–17 business days after dispatch | §3 表格："Europe — EU 27, United Kingdom, Switzerland and Norway \| 10–17" |
| 配送范围欧洲 30 国 | 首段："We currently ship to Europe — the European Union (27 countries), the United Kingdom, Switzerland and Norway." |
| tracking 邮件 | §2："You will receive a shipping confirmation email with tracking information once your order has been dispatched."；§5："When your order ships, we will send you an email with a tracking number." |
| estimates / 可能延误 | §3："Delivery times below are counted from dispatch and are estimates."；§7："Delivery times are estimates and may occasionally be affected by customs processing, carrier delays, bad weather or other events beyond our control." |
| 页面链接 | /pages/shipping-delivery 200（同日抓取，正文 2011 字符） |

## 4. 不能说的话 / 待确认

- ❌ "guaranteed delivery" / "will arrive by {{date}}"——政策页无此承诺（§3 明确为 estimates）
- ❌ 具体承运商名称、具体 tracking URL 模板——页面只写 "international tracked delivery services"（§4）
- ❌ 编造轨迹（清关中 / 派送中）——没有承运商数据就不说
- ❌ 写"我们发美国/加拿大/全球"——老板 2026-11-12 定：**只发欧洲 30 国**
- ❌ 承诺加急 / 指定日期送达——[待老板确认]（页面无加急服务）
- ⚠️ 客户说"已超过 3 个工作日还没发货" → 先查订单（走 05），不要在这封里承诺补偿

## 5. 变量

| 变量 | 必填 | 说明 |
|---|---|---|
| {{customer_name}} | 否 | 不知道名字就用 "there" |
| {{order_number}} | 是 | 主题里用；客户没给就改成 "your Glomyx order" 并在正文要订单号 |
| （无签名变量） | — | 落款固定 **Glomyx Support Team**（不署个人名、不带邮箱行） |