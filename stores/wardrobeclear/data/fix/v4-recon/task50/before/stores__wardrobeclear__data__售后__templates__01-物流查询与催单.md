# 01 · 物流查询与催单

> 级别：**A**（已发货、有有效单号、纯状态查询）｜**B**（未发货、超过处理时效、无单号、要求承诺）
> 最后核对：2026-11-13（运输时效统一 10–17，对齐 live Shipping Policy）
> 口径：**退货制（D31，2026-11-10）**｜本模板不涉及退货；如需给退款，用 `退货退款-口径.md` 的标准句

---

## 何时用

**A 级（可直接回复）**
- 客户只问“我的订单到哪了 / 什么时候到 / 发一下单号”。
- 订单已发货，物流单号有效，承运商有轨迹。
- 邮件里没有退款、换货、赔偿、投诉、拒付、差评等词。
- 发件邮箱与订单邮箱一致。

**B 级（写草稿待批）**
- 订单还没发货，或下单超过 3 个工作日仍无发货记录。
- 有单号但承运商查不到、单号无效。
- 客户要求“保证某天前送到”“必须今天发”。
- 发件邮箱与订单邮箱不一致。
- 客户同时提到退款/换货/赔偿（转对应模板，不在本模板承诺）。

**C 级（立即上报）**
- 客户提到 chargeback / dispute / bank / claim / fraud / 差评 / 曝光。
- 下单超过总窗口仍未妥投（3 个工作日处理 + 17 个工作日运输 = 20 个工作日）。
- 客户已二次以上催同一单且拒绝等待。

---

## 发送前必须确认

- [ ] 发件邮箱 = 订单邮箱
- [ ] 订单号有效，订单状态（未发货 / 已发货 / 运输中 / 已签收）
- [ ] 下单时间、发货时间
- [ ] 承运商、物流单号、追踪链接
- [ ] 最新一条物流轨迹及时间
- [ ] 是否超过承诺窗口：处理 3 个工作日 + 17 个工作日运输（区间 10–17，Express；总窗口 20 个工作日）
- [ ] 客户姓名只取名字，不写全名

---

## 不能说什么

- 不承诺具体到达日期，不写 `guaranteed delivery`、`will arrive by`。
- 没发货不能说“已发货”；没有轨迹不能编“清关中/派送中”。
- 不把延误甩给“海关/天气/节假日”而没有承运商证据。
- 不主动承诺退款、补发、优惠券（属 B 级）。
- 不透露仓库地址、内部履约系统、其他客户信息。
- 不写“请耐心等待”作为唯一答复。

---

## A 级 · 已发货，客户查物流

### 中文

**主题：** Re: 订单 {{order_number}} 物流进度

```
Hi {{customer_name}},

感谢你的来信。我已查询订单 {{order_number}}：

- 下单日期：{{order_date}}
- 发货日期：{{ship_date}}
- 承运商：{{carrier}}
- 物流单号：{{tracking_number}}
- 追踪链接：{{tracking_url}}
- 最新轨迹：{{last_scan}}

包裹发货后通常需要 10–17 个工作日送达（我们只发 Express），预计在 {{delivery_window}} 前后到达。这是预估时间，不是保证送达日期。以上时效为预估，可能因目的地和清关处理而变化。

如果到 {{followup_date}} 物流轨迹仍没有更新，请直接回复本邮件，我会向承运商发起查询并继续跟进。

{{agent_name}}
WardrobeClear 客服
support@wardrobeclear.com
```

### English

**Subject:** Re: Your WardrobeClear order {{order_number}} — shipping update

```
Hi {{customer_name}},

Thanks for reaching out. I've checked order {{order_number}} for you:

- Order date: {{order_date}}
- Ship date: {{ship_date}}
- Carrier: {{carrier}}
- Tracking number: {{tracking_number}}
- Tracking link: {{tracking_url}}
- Latest update: {{last_scan}}

Delivery after dispatch is estimated at 10–17 business days (Express is our only shipping method). Your estimated delivery window is {{delivery_window}}. Delivery times are estimates and may vary depending on destination and customs processing; this is not a guaranteed delivery date.

If there is no tracking update by {{followup_date}}, just reply to this email and I'll open a trace with the carrier and follow up with you.

Best regards,
{{agent_name}}
WardrobeClear Customer Support
support@wardrobeclear.com
```

---

## B 级 · 未发货 / 催单

### 中文

**主题：** Re: 订单 {{order_number}} 发货进度

```
Hi {{customer_name}},

感谢你的来信，也抱歉让你久等。

我已核对订单 {{order_number}}：目前订单仍在处理中，尚未产生物流单号。我们的订单处理时效是 3 个工作日，发货后系统会把承运商和单号发到你的邮箱。

我已把这单标记为优先跟进，并会在 {{followup_date}} 前给你一次明确更新。如果届时仍未发货，我会给出具体的解决方案，不需要你反复追问。

{{agent_name}}
WardrobeClear 客服
support@wardrobeclear.com
```

### English

**Subject:** Re: Your WardrobeClear order {{order_number}} — dispatch update

```
Hi {{customer_name}},

Thanks for reaching out, and I'm sorry for the wait.

I've checked order {{order_number}}. It is still being processed and does not have a tracking number yet. Our processing time is 3 business days, and you'll receive the carrier and tracking details by email as soon as it ships.

I've flagged this order for priority follow-up and will send you a clear update by {{followup_date}}. If it still hasn't shipped by then, I'll give you a concrete solution — you won't need to keep chasing us.

Best regards,
{{agent_name}}
WardrobeClear Customer Support
support@wardrobeclear.com
```

> B 级说明：`{{followup_date}}` 和“优先跟进”是承诺，必须老板批准后再发；不能批“明天一定发”。

## 分支：客户问运费 / 觉得运费贵

按 `00-模板使用说明.md` §3.1 的新口径答：$6.99（$0.01–29.99）/ $30+ 免，只有 Express，不解释成本、不承诺减免；⚠️ 结账实际仍 $15（后台未同步），客户被多收按「多收必退」上报老板。

**中文**

**主题：** Re: 订单 {{order_number}} 运费说明

```
Hi {{customer_name}}，

我们的运费按商品金额计算：订单 $0.01–29.99 为 $6.99，满 $30 免运费。我们只有 Express 一种配送方式；发货后通常 10–17 个工作日送达。以上时效为预估，可能因目的地和清关处理而变化。

如果这笔运费和你看到的不一致，把订单号发我，我核对后回复你。

{{agent_name}}
WardrobeClear 客服
support@wardrobeclear.com
```

**English**

**Subject:** Re: Your WardrobeClear order {{order_number}} — shipping cost

```
Hi {{customer_name}},

Shipping is charged on the item subtotal: $6.99 for orders of $0.01–$29.99, and free for orders of $30 or more. Express is our only shipping method. Delivery after dispatch is estimated at 10–17 business days. Delivery times are estimates and may vary depending on destination and customs processing.

If the charge doesn't match what you saw, send me your order number and I'll check it for you.

Best regards,
{{agent_name}}
WardrobeClear Customer Support
support@wardrobeclear.com
```

> 不承诺减免、不退运费、不说 Standard / $4.99 / $25 / $9.99；客户说的是“被加收关税/到付” → 转 `09-拒付威胁.md` 模板 D。**结账实际仍 $15（后台未同步）：客户被多收 → 上报老板「多收必退」，不自行承诺已改。**

---

## 变量来源

| 变量 | 来源 | 缺失时 |
|---|---|---|
| `{{order_date}}` | Shopify 订单 | 不写，不能猜 |
| `{{ship_date}}` | Shopify fulfillment | 未发货则用 B 模板 |
| `{{carrier}}` / `{{tracking_number}}` | fulfillment | 缺失转 B |
| `{{last_scan}}` | 承运商轨迹 | 无轨迹转 B |
| `{{delivery_window}}` | 发货日 + 10–17 个工作日 | 按发货日计算；仅作预估 |
| `{{followup_date}}` | 发送日 + 2 个工作日 | 按 SLA 计算 |

---

## 升级条件

- 下单 > 3 个工作日未发货 → 转 B，通知履约；> 5 个工作日 → C。
- 发货后超过 17 个工作日运输上限 + 2 个工作日仍未妥投 → C，转 `09-拒付威胁.md` 的安抚结构 + 拒付风险清单。
- 客户提到退款/赔偿/拒付/差评 → 转对应模板，不在本模板承诺。
- 物流轨迹显示 delivered 但客户说没收到 → 转 `02-已发货未收到.md`，按 C 级处理。
- 客户问运费 / 运费争议 → 本模板“客户问运费”分支；被加收关税/到付 → `09` 模板 D。

---

## 变更记录

| 版本 | 日期 | 变更 |
|---|---|---|
| v1.0 | 2026-11-09 | 首版：A/B 两级、中英模板 |
| v1.1 | 2026-11-09 | 时效曾改单一窗口（仅 Express，已作废，见 v1.3）、处理 3 个工作日；新增运费三档分支；超时阈值统一按工作日 |
| v1.2 | 2026-11-10 | **D31 + 新运费口径**：旧区域时效表（已作废）；运费 $6.99 / $30+ 免；标注结账仍 $15 | wardrobeclear-ops |
| v1.3 | 2026-11-12 | 运输时效曾按 live 页面区域分档（已作废，见 v1.4）；A 级与运费分支加「预估/清关可能影响」保护句 | wardrobeclear-mail |
| v1.4 | 2026-11-13 | **运输时效统一 10–17 个工作日**：A 级中英正文 / 运费分支 / 变量 / C 级与升级条件（总窗口 20 个工作日）同步；保留保护句 | wardrobeclear-mail |
